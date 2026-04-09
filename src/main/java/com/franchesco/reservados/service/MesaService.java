package com.franchesco.reservados.service;

import com.franchesco.reservados.model.Mesa;
import com.franchesco.reservados.repository.MesaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MesaService {

    private final MesaRepository mesaRepository;

    public List<Mesa> obtenerTodas() {
        return mesaRepository.findAll();
    }

    public List<Mesa> obtenerPorEspacio(Long espacioId) {
        return mesaRepository.findByEspacioId(espacioId);
    }

    public Optional<Mesa> obtenerPorId(Long id) {
        return mesaRepository.findById(id);
    }

    public List<Mesa> filtrar(Mesa.Zona zona, Integer capacidadMinima) {
        if (zona != null && capacidadMinima != null) {
            return mesaRepository.findByZonaAndCapacidadGreaterThanEqual(zona, capacidadMinima);
        }
        if (zona != null) {
            return mesaRepository.findByZona(zona);
        }
        if (capacidadMinima != null) {
            return mesaRepository.findByCapacidadGreaterThanEqual(capacidadMinima);
        }
        return mesaRepository.findAll();
    }

    public Mesa crear(Mesa mesa) {
        mesa.setEstado(Mesa.EstadoMesa.LIBRE);
        return mesaRepository.save(mesa);
    }

    public Mesa actualizarEstado(Long id, Mesa.EstadoMesa nuevoEstado) {
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mesa no encontrada"));

        if (nuevoEstado == Mesa.EstadoMesa.RESERVADA &&
                (mesa.getEstado() == Mesa.EstadoMesa.OCUPADA || mesa.getEstado() == Mesa.EstadoMesa.RESERVADA)) {
            throw new RuntimeException("La mesa no está disponible");
        }

        mesa.setEstado(nuevoEstado);
        return mesaRepository.save(mesa);
    }

    public Mesa actualizarPosicion(Long id, Integer posX, Integer posY) {
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mesa no encontrada"));
        mesa.setPosX(posX);
        mesa.setPosY(posY);
        return mesaRepository.save(mesa);
    }

    public void eliminar(Long id) {
        Mesa mesa = mesaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mesa no encontrada"));
        mesaRepository.delete(mesa);
    }
}