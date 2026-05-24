/*
 * Repository de reservas.
 * Ademas de operaciones CRUD hereda consultas automaticas y define una consulta
 * clave para detectar solapes de horarios.
 */
package com.franchesco.reservados.repository;

import com.franchesco.reservados.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {
    // Spring deduce "WHERE fecha = ?" a partir del nombre del metodo.
    List<Reserva> findByFecha(LocalDate fecha);
    // Util para consultas por cliente y posibles ampliaciones futuras.
    List<Reserva> findByEmailCliente(String email);
    List<Reserva> findByEstado(Reserva.EstadoReserva estado);
    // Se usa en la tarea automatica de no-show.
    List<Reserva> findByEstadoAndFechaAndHoraBefore(
            Reserva.EstadoReserva estado, LocalDate fecha, LocalTime hora);
    // Busca la primera reserva activa de una mesa en un dia.
    Optional<Reserva> findFirstByMesaIdAndFechaAndEstadoInOrderByHoraAsc(
            Long mesaId, LocalDate fecha, List<Reserva.EstadoReserva> estados);
    // Sirve para cargar reservas activas del dia con un solo acceso.
    List<Reserva> findByFechaAndEstadoIn(LocalDate fecha, List<Reserva.EstadoReserva> estados);
    Optional<Reserva> findByCodigoPublico(String codigoPublico);

    /**
     * Cuenta reservas que solapan con la franja [horaAntes, horaFin].
     * Dos reservas de duración D solapan si: E ∈ (hora-D, hora+D)
     */
    @Query("SELECT COUNT(r) FROM Reserva r WHERE r.mesaId = :mesaId AND r.fecha = :fecha " +
           "AND r.estado IN :estados AND r.hora > :horaAntes AND r.hora < :horaFin")
    long countConflictosEnFranja(
            @Param("mesaId") Long mesaId,
            @Param("fecha") LocalDate fecha,
            @Param("horaAntes") LocalTime horaAntes,
            @Param("horaFin") LocalTime horaFin,
            @Param("estados") List<Reserva.EstadoReserva> estados);
}
