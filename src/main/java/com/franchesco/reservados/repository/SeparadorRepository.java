package com.franchesco.reservados.repository;

import com.franchesco.reservados.model.Separador;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SeparadorRepository extends JpaRepository<Separador, Long> {

    List<Separador> findByEspacioId(Long espacioId);
}
