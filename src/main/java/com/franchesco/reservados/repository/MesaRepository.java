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
}