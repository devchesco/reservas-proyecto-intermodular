/*
 * Repository de Spring Data JPA para Espacio.
 * Esta capa centraliza acceso a BD y evita escribir consultas en controllers.
 */
package com.franchesco.reservados.repository;

import com.franchesco.reservados.model.Espacio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EspacioRepository extends JpaRepository<Espacio, Long> {

    List<Espacio> findByActivoTrue();
}
