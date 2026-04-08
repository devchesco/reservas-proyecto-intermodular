package com.franchesco.reservados.repository;

import com.franchesco.reservados.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {
    List<Reserva> findByFecha(LocalDate fecha);
    List<Reserva> findByEmailCliente(String email);
    List<Reserva> findByEstado(Reserva.EstadoReserva estado);
}