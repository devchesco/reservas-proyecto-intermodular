/*
 * Entidad principal de reservas.
 * Modela la informacion de una solicitud o reserva confirmada: cliente, fecha,
 * hora, numero de personas, estado y posible mesa asociada.
 */
package com.franchesco.reservados.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;
@Data
@Entity
@Table(name = "reservas")
public class Reserva {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(nullable = false)
    private LocalTime hora;

    @Column(nullable = false)
    private Integer numPersonas;

    @Column(nullable = false)
    private String nombreCliente;

    @Column(nullable = false)
    private String emailCliente;

    private String telefono;

    private String notas;

    // En el estado actual del proyecto se guarda como id simple y no como relacion JPA a Mesa.
    private Long mesaId;

    @Column(unique = true, length = 8)
    private String codigoPublico;

    // Este campo solo se usa en memoria para decidir si el service debe autoasignar mesa.
    @Transient
    private boolean autoAsignar = false;

    @Enumerated(EnumType.STRING)
    private EstadoReserva estado = EstadoReserva.PENDIENTE;

    public enum EstadoReserva {
        PENDIENTE, CONFIRMADA, CANCELADA, NO_PRESENTADO
    }
}
