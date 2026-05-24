/*
 * Repository de separadores del mapa.
 * Mantiene la misma separacion por capas que el resto del backend.
 */
package com.franchesco.reservados.repository;

import com.franchesco.reservados.model.Separador;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SeparadorRepository extends JpaRepository<Separador, Long> {

    List<Separador> findByEspacioId(Long espacioId);
}
