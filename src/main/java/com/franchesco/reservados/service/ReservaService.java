/*
 * Service principal de reservas.
 * Aqui vive la logica central del proyecto: validacion de franja, autoasignacion,
 * cambios de estado y notificaciones.
 */
package com.franchesco.reservados.service;

import com.franchesco.reservados.dto.ReservaActivaDTO;
import com.franchesco.reservados.dto.ReservaPublicaRequest;
import com.franchesco.reservados.dto.ReservaPublicaResponse;
import com.franchesco.reservados.model.Mesa;
import com.franchesco.reservados.model.Reserva;
import com.franchesco.reservados.repository.ReservaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ReservaService {

    // Repository principal para leer y guardar reservas.
    private final ReservaRepository reservaRepository;
    // Servicio de infraestructura que envia notificaciones al cliente.
    private final EmailService emailService;
    // Se reutiliza para disponibilidad y autoasignacion de mesas.
    private final MesaService mesaService;

    // Minutos de margen tras la hora reservada para considerar no-show.
    @Value("${app.noshow.minutos-espera:30}")
    private int minutosEsperaNoShow;

    // Permite desactivar esta automatizacion por configuracion.
    @Value("${app.noshow.habilitado:true}")
    private boolean noShowHabilitado;

    // Duracion standard usada para calcular choques entre reservas.
    @Value("${app.reserva.duracion-min:90}")
    private int duracionMin;

    @Value("${app.reserva.horario-apertura:12:00}")
    private String horarioApertura;

    @Value("${app.reserva.horario-cierre:23:30}")
    private String horarioCierre;

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern TELEFONO_PATTERN = Pattern.compile("^[+0-9 ()-]{6,20}$");

    public List<Reserva> obtenerTodas() {
        // Caso simple de listado completo para el panel interno.
        return reservaRepository.findAll();
    }

    public Optional<Reserva> obtenerPorId(Long id) {
        // Optional representa "puede existir o no" sin usar null directamente.
        return reservaRepository.findById(id);
    }

    public List<Reserva> obtenerPorFecha(LocalDate fecha) {
        // Este camino lo usa el frontend cuando filtra reservas por dia.
        return reservaRepository.findByFecha(fecha);
    }

    // Estos estados se consideran "vivos" a efectos de conflicto horario.
    private static final List<Reserva.EstadoReserva> ESTADOS_ACTIVOS =
            List.of(Reserva.EstadoReserva.PENDIENTE, Reserva.EstadoReserva.CONFIRMADA);

    private void validarFranja(Long mesaId, LocalDate fecha, LocalTime hora) {
        // Usa una ventana de duracion para detectar si ya existe otra reserva que se solape.
        LocalTime horaAntes = hora.minusMinutes(duracionMin);
        LocalTime horaFin   = hora.plusMinutes(duracionMin);
        // La consulta no necesita traer objetos completos: solo saber si existe conflicto.
        long conflictos = reservaRepository.countConflictosEnFranja(
                mesaId, fecha, horaAntes, horaFin, ESTADOS_ACTIVOS);
        if (conflictos > 0) throw new IllegalStateException("Ya existe una reserva para esa mesa en ese horario");
    }

    private String generarCodigo() {
        // Se recorta un UUID para producir un codigo corto mas facil de leer y comunicar.
        return UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    }

    private boolean esTextoVacio(String valor) {
        return valor == null || valor.trim().isEmpty();
    }

    private LocalTime apertura() {
        return LocalTime.parse(horarioApertura);
    }

    private LocalTime cierre() {
        return LocalTime.parse(horarioCierre);
    }

    private Mesa validarDatosReserva(Reserva reserva) {
        if (reserva == null) {
            throw new IllegalArgumentException("La reserva es obligatoria");
        }
        if (reserva.getFecha() == null) {
            throw new IllegalArgumentException("La fecha de la reserva es obligatoria");
        }
        if (reserva.getFecha().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("La fecha debe ser hoy o posterior");
        }
        if (reserva.getHora() == null) {
            throw new IllegalArgumentException("La hora de la reserva es obligatoria");
        }
        if (reserva.getHora().isBefore(apertura()) || reserva.getHora().isAfter(cierre())) {
            throw new IllegalArgumentException(
                    "La reserva debe estar entre " + horarioApertura + " y " + horarioCierre);
        }
        if (reserva.getNumPersonas() == null || reserva.getNumPersonas() < 1) {
            throw new IllegalArgumentException("El numero de personas debe ser al menos 1");
        }
        if (esTextoVacio(reserva.getNombreCliente())) {
            throw new IllegalArgumentException("El nombre del cliente es obligatorio");
        }
        if (esTextoVacio(reserva.getEmailCliente())) {
            throw new IllegalArgumentException("El email del cliente es obligatorio");
        }
        if (!EMAIL_PATTERN.matcher(reserva.getEmailCliente().trim()).matches()) {
            throw new IllegalArgumentException("El email no tiene un formato valido");
        }
        if (!esTextoVacio(reserva.getTelefono()) &&
                !TELEFONO_PATTERN.matcher(reserva.getTelefono().trim()).matches()) {
            throw new IllegalArgumentException("El telefono no tiene un formato valido");
        }

        if (reserva.getMesaId() == null) {
            if (!reserva.isAutoAsignar()) {
                throw new IllegalArgumentException("Selecciona una mesa o activa la autoasignacion");
            }
            return null;
        }

        Mesa mesa = mesaService.obtenerPorId(reserva.getMesaId())
                .orElseThrow(() -> new RuntimeException("Mesa no encontrada"));
        if (mesa.getEstado() == Mesa.EstadoMesa.FUERA_DE_SERVICIO) {
            throw new IllegalStateException("La mesa no esta disponible");
        }
        if (reserva.getNumPersonas() > mesa.getCapacidad()) {
            throw new IllegalArgumentException("El numero de personas supera la capacidad de la mesa");
        }
        return mesa;
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public Reserva crear(Reserva reserva) {
        validarDatosReserva(reserva);

        reserva.setCodigoPublico(generarCodigo());

        if (reserva.getMesaId() != null) {
            // Si ya viene mesa seleccionada, primero se valida que la franja siga libre.
            validarFranja(reserva.getMesaId(), reserva.getFecha(), reserva.getHora());
        } else if (reserva.isAutoAsignar()) {
            // La autoasignacion pregunta por candidatas ya filtradas por capacidad y conflictos.
            List<Mesa> disponibles = mesaService.getMesasDisponibles(
                    reserva.getFecha(), reserva.getHora(), reserva.getNumPersonas());
            if (disponibles.isEmpty())
                throw new IllegalStateException("No hay mesas disponibles para esa franja horaria");
            // Se elige la primera porque MesaService ya las ordena por capacidad ascendente.
            reserva.setMesaId(disponibles.get(0).getId());
        }

        // Toda reserva nueva nace en estado PENDIENTE hasta confirmacion posterior.
        reserva.setEstado(Reserva.EstadoReserva.PENDIENTE);
        // Desde este punto la reserva ya existe realmente en base de datos.
        Reserva guardada = reservaRepository.save(reserva);
        // El email se envia despues de guardar para no notificar una reserva inexistente.
        emailService.enviarConfirmacionReserva(guardada);
        return guardada;
    }

    public ReservaPublicaResponse crearPublica(ReservaPublicaRequest req) {
        if (req == null) {
            throw new IllegalArgumentException("Los datos de la reserva son obligatorios");
        }
        // Se traduce manualmente el DTO externo al modelo interno para no acoplar ambas capas.
        Reserva reserva = new Reserva();
        reserva.setNombreCliente(req.nombreCliente());
        reserva.setEmailCliente(req.emailCliente());
        reserva.setTelefono(req.telefono());
        reserva.setFecha(req.fecha());
        reserva.setHora(req.hora());
        reserva.setNumPersonas(req.numPersonas());
        reserva.setNotas(req.notas());

        if (req.mesaId() != null) {
            // Mesa concreta elegida por el cliente desde el flujo publico.
            reserva.setMesaId(req.mesaId());
        } else {
            // La reserva publica sin mesa explicitamente elegida se crea en modo autoasignar.
            reserva.setAutoAsignar(true);
        }

        // Reutilizar crear() garantiza mismas reglas para reservas internas y publicas.
        Reserva guardada = crear(reserva);

        String mesaInfo = guardada.getMesaId() != null
                ? mesaService.obtenerPorId(guardada.getMesaId())
                        .map(m -> "Mesa " + m.getNumero() + " — " + m.getZona().name())
                        .orElse(null)
                : null;

        // La salida publica es un DTO resumido, no la entidad completa del dominio.
        return ReservaPublicaResponse.from(guardada, mesaInfo);
    }

    public Optional<ReservaPublicaResponse> getPublicaPorCodigo(String codigo) {
        // Permite consultar una reserva usando un codigo corto en vez del id interno.
        return reservaRepository.findByCodigoPublico(codigo).map(r -> {
            // Igual que al crear, la mesa se convierte a un texto legible para el cliente.
            String mesaInfo = r.getMesaId() != null
                    ? mesaService.obtenerPorId(r.getMesaId())
                            .map(m -> "Mesa " + m.getNumero() + " — " + m.getZona().name())
                            .orElse(null)
                    : null;
            return ReservaPublicaResponse.from(r, mesaInfo);
        });
    }

    public Reserva confirmar(Long id) {
        Reserva reserva = reservaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada"));
        // Confirmar conserva la reserva original y solo cambia su estado.
        reserva.setEstado(Reserva.EstadoReserva.CONFIRMADA);
        // El nuevo estado queda persistido antes de notificar al cliente.
        Reserva guardada = reservaRepository.save(reserva);
        emailService.enviarConfirmada(guardada);
        return guardada;
    }

    public Reserva cancelar(Long id) {
        Reserva reserva = reservaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada"));
        // Cancelar no borra, deja traza historica del registro.
        reserva.setEstado(Reserva.EstadoReserva.CANCELADA);
        // Mantener historico permite distinguir entre cancelada y eliminada.
        Reserva guardada = reservaRepository.save(reserva);
        emailService.enviarCancelada(guardada);
        return guardada;
    }

    public Reserva marcarNoShow(Long id) {
        Reserva reserva = reservaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada"));
        // Solo ciertos estados pueden pasar a no-show; por ejemplo una cancelada ya no tiene sentido.
        if (reserva.getEstado() != Reserva.EstadoReserva.PENDIENTE &&
                reserva.getEstado() != Reserva.EstadoReserva.CONFIRMADA) {
            throw new RuntimeException("Solo se puede marcar no-show en reservas pendientes o confirmadas");
        }
        reserva.setEstado(Reserva.EstadoReserva.NO_PRESENTADO);
        return reservaRepository.save(reserva);
    }

    // Cada 5 minutos comprueba reservas pasadas sin confirmar ocupación
    @Scheduled(fixedDelay = 5 * 60 * 1000)
    public void autoMarcarNoShow() {
        // Esta tarea automatiza una parte operativa sin depender de accion manual.
        if (!noShowHabilitado) return;
        LocalDateTime limite = LocalDateTime.now().minusMinutes(minutosEsperaNoShow);
        // Se buscan reservas confirmadas mas antiguas que el limite para marcarlas como no presentadas.
        List<Reserva> candidatas = reservaRepository
                .findByEstadoAndFechaAndHoraBefore(
                        Reserva.EstadoReserva.CONFIRMADA,
                        limite.toLocalDate(),
                        limite.toLocalTime()
                );
        candidatas.forEach(r -> {
            // La implementacion actual actualiza una por una las reservas candidatas.
            r.setEstado(Reserva.EstadoReserva.NO_PRESENTADO);
            reservaRepository.save(r);
        });
    }

    public List<ReservaActivaDTO> obtenerActivasHoy() {
        return obtenerActivasPorFecha(LocalDate.now());
    }

    // BUG-004: permite consultar activas de cualquier fecha, no solo el día actual
    public List<ReservaActivaDTO> obtenerActivasPorFecha(LocalDate fecha) {
        List<Reserva.EstadoReserva> activos = List.of(
                Reserva.EstadoReserva.PENDIENTE,
                Reserva.EstadoReserva.CONFIRMADA
        );
        return reservaRepository.findByFechaAndEstadoIn(fecha, activos)
                .stream()
                .map(ReservaActivaDTO::from)
                .toList();
    }

    public void eliminar(Long id) {
        // A diferencia de cancelar, aqui si se elimina fisicamente el registro.
        reservaRepository.deleteById(id);
    }
}
