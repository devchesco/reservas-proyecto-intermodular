package com.franchesco.reservados.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "mesas")
public class Mesa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer numero;

    @Column(nullable = false)
    private Integer capacidad;

    @Enumerated(EnumType.STRING)
    private Zona zona = Zona.INTERIOR;

    @Enumerated(EnumType.STRING)
    private EstadoMesa estado = EstadoMesa.LIBRE;

    private String descripcion;

    private Integer posX;

    private Integer posY;

    @ManyToOne
    @JoinColumn(name = "espacio_id")
    private Espacio espacio;

    public enum Zona {
        INTERIOR, TERRAZA, BARRA, PRIVADO
    }

    public enum EstadoMesa {
        LIBRE, OCUPADA, RESERVADA, FUERA_DE_SERVICIO
    }
}