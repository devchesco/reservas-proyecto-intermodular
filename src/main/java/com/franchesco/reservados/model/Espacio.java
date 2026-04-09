package com.franchesco.reservados.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "espacios")
public class Espacio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    private String descripcion;

    private Integer capacidadTotal;

    private Boolean activo = true;
}
