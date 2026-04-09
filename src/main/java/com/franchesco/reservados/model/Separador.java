package com.franchesco.reservados.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "separadores")
public class Separador {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer posX;

    @Column(nullable = false)
    private Integer posY;

    @Enumerated(EnumType.STRING)
    private Orientacion orientacion = Orientacion.HORIZONTAL;

    @Column(nullable = false)
    private Integer longitud = 1;

    @ManyToOne
    @JoinColumn(name = "espacio_id", nullable = false)
    private Espacio espacio;

    public enum Orientacion {
        HORIZONTAL, VERTICAL
    }
}
