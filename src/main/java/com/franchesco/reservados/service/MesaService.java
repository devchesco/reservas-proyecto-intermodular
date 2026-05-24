/*
 * Service del backend para mesas.
 * Esta clase combina operaciones CRUD con logica de disponibilidad y estado del mapa.
 */
package com.franchesco.reservados.service;

import com.franchesco.reservados.dto.MapaEstadoDTO;
import com.franchesco.reservados.dto.ReservaActivaDTO;
import com.franchesco.reservados.dto.SeparadorMapaDTO;
import com.franchesco.reservados.model.Mesa;
import com.franchesco.reservados.model.Reserva;
import com.franchesco.reservados.model.Separador;
import com.franchesco.reservados.repository.MesaRepository;
import com.franchesco.reservados.repository.ReservaRepository;
import com.franchesco.reservados.repository.SeparadorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MesaService {

    private final MesaRepository mesaRepository;
    private final ReservaRepository reservaRepository;
    private final SeparadorRepository separadorRepository;

    @Value("${app.ventana-reserva-horas:2}")
    private int ventanaHoras;

    @Value("${app.reserva.duracion-min:90}")
    private int duracionMin;

    public List<Mesa> obtenerTodas() {
        // Listado completo, usado sobre todo por pantallas internas.
        return mesaRepository.findAll();
    }

    public List<Mesa> obtenerPorEspacio(Long espacioId) {
        // Muy importante para que cada pestaña del mapa muestre solo sus mesas.
        return mesaRepository.findByEspacioId(espacioId);
    }

    public Optional<Mesa> obtenerPorId(Long id) {
        // Se usa para enriquecer respuestas cuando solo se conoce el id de la mesa.
        return mesaRepository.findById(id);
    }

    public List<Mesa> filtrar(Mesa.Zona zona, Integer capacidadMinima) {
        // Este metodo evita crear endpoints distintos para cada combinacion simple de filtros.
        if (zona != null && capacidadMinima != null) {
            return mesaRepository.findByZonaAndCapacidadGreaterThanEqual(zona, capacidadMinima);
        }
        if (zona != null) {
            return mesaRepository.findByZona(zona);
        }
        if (capacidadMinima != null) {
            return mesaRepository.findByCapacidadGreaterThanEqual(capacidadMinima);
        }
        return mesaRepository.findAll();
    }

    public Mesa crear(Mesa mesa) {
        // BUG-005: evitar dos mesas con el mismo número en el mismo espacio
        if (mesa.getEspacio() != null && mesa.getEspacio().getId() != null
                && mesaRepository.existsByNumeroAndEspacioId(mesa.getNumero(), mesa.getEspacio().getId())) {
            throw new IllegalStateException("Ya existe una mesa con ese número en este espacio");
        }
        mesa.setEstado(Mesa.EstadoMesa.LIBRE);
        return mesaRepository.save(mesa);
    }

    public Mesa actualizarEstado(Long id, Mesa.EstadoMesa nuevoEstado) {
        // Cambiar estado afecta a como se representa y usa la mesa en el resto del sistema.
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mesa no encontrada"));

        if (nuevoEstado == Mesa.EstadoMesa.RESERVADA &&
                (mesa.getEstado() == Mesa.EstadoMesa.OCUPADA || mesa.getEstado() == Mesa.EstadoMesa.RESERVADA)) {
            throw new RuntimeException("La mesa no está disponible");
        }

        mesa.setEstado(nuevoEstado);
        return mesaRepository.save(mesa);
    }

    private static final int GRID_COLS = 12;
    private static final int GRID_ROWS = 8;

    private void validarCoordenadasMapa(Integer posX, Integer posY) {
        if (posX == null || posY == null)
            throw new IllegalArgumentException("Las coordenadas de posición son obligatorias");
        if (posX < 0 || posX >= GRID_COLS || posY < 0 || posY >= GRID_ROWS)
            throw new IllegalArgumentException(
                    "Posición fuera de los límites del mapa (%d,%d). Válido: 0–%d, 0–%d"
                            .formatted(posX, posY, GRID_COLS - 1, GRID_ROWS - 1));
    }

    public Mesa actualizarPosicion(Long id, Integer posX, Integer posY) {
        validarCoordenadasMapa(posX, posY);
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mesa no encontrada"));

        Long espacioId = mesa.getEspacio() != null ? mesa.getEspacio().getId() : null;
        if (espacioId != null) {
            // Consulta directa a BD: no carga el resto de mesas en memoria.
            if (mesaRepository.existsByEspacioIdAndPosXAndPosYAndIdNot(espacioId, posX, posY, id))
                throw new IllegalArgumentException("Ya hay una mesa en la posición (%d,%d)".formatted(posX, posY));
        }

        mesa.setPosX(posX);
        mesa.setPosY(posY);
        return mesaRepository.save(mesa);
    }

    public void eliminar(Long id) {
        // Aqui no hay borrado logico: la mesa se elimina fisicamente.
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mesa no encontrada"));
        mesaRepository.delete(mesa);
    }

    private static final List<Reserva.EstadoReserva> ESTADOS_ACTIVOS =
            List.of(Reserva.EstadoReserva.PENDIENTE, Reserva.EstadoReserva.CONFIRMADA);

    public List<Mesa> getMesasDisponibles(LocalDate fecha, LocalTime hora, int comensales) {
        // Se calcula una franja horaria para detectar conflictos de reserva alrededor de la hora solicitada.
        LocalTime horaAntes = hora.minusMinutes(duracionMin);
        LocalTime horaFin   = hora.plusMinutes(duracionMin);
        return mesaRepository.findByCapacidadGreaterThanEqual(comensales)
                .stream()
                .filter(m -> m.getEstado() == Mesa.EstadoMesa.LIBRE)
                .filter(m -> reservaRepository.countConflictosEnFranja(
                        m.getId(), fecha, horaAntes, horaFin, ESTADOS_ACTIVOS) == 0)
                .sorted(Comparator.comparingInt(Mesa::getCapacidad))
                .toList();
    }

    public String getEstadoEnFranja(Long mesaId, LocalDate fecha, LocalTime hora) {
        // El mapa calcula disponibilidad por franja temporal, no solo por el estado persistido de la mesa.
        LocalTime horaAntes = hora.minusMinutes(duracionMin);
        LocalTime horaFin   = hora.plusMinutes(duracionMin);
        long conflictos = reservaRepository.countConflictosEnFranja(
                mesaId, fecha, horaAntes, horaFin, ESTADOS_ACTIVOS);
        return conflictos > 0 ? "RESERVADA" : "LIBRE";
    }

    public MapaEstadoDTO getEstadoCompleto(Long espacioId, LocalDate fecha, LocalTime hora, int comensales) {
        // Si llega espacioId se acota el mapa a una sola zona; si no, se construye con todo.
        List<Mesa> todasMesas = espacioId != null
                ? mesaRepository.findByEspacioId(espacioId)
                : mesaRepository.findAll();
        List<Separador> separadores = espacioId != null
                ? separadorRepository.findByEspacioId(espacioId)
                : separadorRepository.findAll();

        List<MapaEstadoDTO.MesaEstadoItem> items = todasMesas.stream().map(m -> {
            // BUG-002: mesas fuera de servicio no participan en disponibilidad
            if (m.getEstado() == Mesa.EstadoMesa.FUERA_DE_SERVICIO) {
                return new MapaEstadoDTO.MesaEstadoItem(
                        m.getId(), m.getNumero(), m.getZona().name(), m.getCapacidad(),
                        m.getPosX(), m.getPosY(), "FUERA_DE_SERVICIO", false);
            }
            String estado = getEstadoEnFranja(m.getId(), fecha, hora);
            boolean seleccionable = "LIBRE".equals(estado) && m.getCapacidad() >= comensales;
            return new MapaEstadoDTO.MesaEstadoItem(
                    m.getId(), m.getNumero(), m.getZona().name(), m.getCapacidad(),
                    m.getPosX(), m.getPosY(), estado, seleccionable);
        }).toList();

        return new MapaEstadoDTO(items, separadores.stream().map(SeparadorMapaDTO::from).toList());
    }

    public Optional<ReservaActivaDTO> getReservaActiva(Long mesaId) {
        LocalDate hoy = LocalDate.now();
        LocalTime ahora = LocalTime.now();
        LocalTime inicio = ahora.minusHours(ventanaHoras);
        LocalTime fin = ahora.plusHours(ventanaHoras);

        List<Reserva.EstadoReserva> estadosActivos = List.of(
                Reserva.EstadoReserva.PENDIENTE,
                Reserva.EstadoReserva.CONFIRMADA
        );

        return reservaRepository
                .findFirstByMesaIdAndFechaAndEstadoInOrderByHoraAsc(mesaId, hoy, estadosActivos)
                // Solo interesa una reserva cercana a la hora actual, no cualquier reserva del dia.
                .filter(r -> !r.getHora().isBefore(inicio) && !r.getHora().isAfter(fin))
                .map(ReservaActivaDTO::from);
    }
}
