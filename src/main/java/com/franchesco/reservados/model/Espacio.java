/*
 * Entidad Java del backend.
 * Representa un espacio fisico del restaurante, por ejemplo una sala o terraza.
 * Esta clase esta en model porque describe datos persistentes del negocio y JPA
 * la usa para mapear la tabla "espacios" en base de datos.
 */
package com.franchesco.reservados.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "espacios")
public class Espacio {

    // Identificador unico generado por la base de datos.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    private String descripcion;

    private Integer capacidadTotal;

    // Permite desactivar sin borrar definitivamente el registro.
    private Boolean activo = true;
}
