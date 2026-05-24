/*
 * Repository de mesas.
 * Lo usan los servicios para leer, crear y filtrar mesas sin mezclar SQL manual
 * en la capa de negocio.
 */
package com.franchesco.reservados.repository;

import com.franchesco.reservados.model.Mesa;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MesaRepository extends JpaRepository<Mesa, Long> {

    List<Mesa> findByEstado(Mesa.EstadoMesa estado);

    List<Mesa> findByCapacidadGreaterThanEqual(Integer capacidad);

    List<Mesa> findByZona(Mesa.Zona zona);

    List<Mesa> findByZonaAndCapacidadGreaterThanEqual(Mesa.Zona zona, Integer capacidad);

    List<Mesa> findByEspacioId(Long espacioId);

    boolean existsByEspacioId(Long espacioId);

    // BUG-005: detecta duplicado de número dentro del mismo espacio
    boolean existsByNumeroAndEspacioId(Integer numero, Long espacioId);

    // Comprueba colisión de celda excluyendo la propia mesa (para drag & drop)
    boolean existsByEspacioIdAndPosXAndPosYAndIdNot(Long espacioId, Integer posX, Integer posY, Long id);
}
