/*
 * Service del backend para espacios.
 * La capa service contiene reglas de negocio y coordinacion entre repositorios.
 * Aqui no se manejan detalles HTTP; eso queda en el controller.
 */
package com.franchesco.reservados.service;

import com.franchesco.reservados.model.Espacio;
import com.franchesco.reservados.repository.EspacioRepository;
import com.franchesco.reservados.repository.MesaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EspacioService {

    private final EspacioRepository espacioRepository;
    private final MesaRepository mesaRepository;

    public List<Espacio> obtenerTodos() {
        return espacioRepository.findAll();
    }

    public List<Espacio> obtenerActivos() {
        return espacioRepository.findByActivoTrue();
    }

    public Optional<Espacio> obtenerPorId(Long id) {
        return espacioRepository.findById(id);
    }

    public Espacio crear(Espacio espacio) {
        // Un espacio nuevo se marca activo por defecto para aparecer en el sistema.
        espacio.setActivo(true);
        return espacioRepository.save(espacio);
    }

    public Espacio actualizar(Long id, Espacio datos) {
        Espacio espacio = espacioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Espacio no encontrado"));
        espacio.setNombre(datos.getNombre());
        espacio.setDescripcion(datos.getDescripcion());
        espacio.setCapacidadTotal(datos.getCapacidadTotal());
        return espacioRepository.save(espacio);
    }

    public void desactivar(Long id) {
        Espacio espacio = espacioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Espacio no encontrado"));
        if (mesaRepository.existsByEspacioId(id)) {
            throw new RuntimeException("No se puede desactivar un espacio con mesas asignadas");
        }
        espacio.setActivo(false);
        espacioRepository.save(espacio);
    }
}
