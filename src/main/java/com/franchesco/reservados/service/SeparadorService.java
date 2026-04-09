package com.franchesco.reservados.service;

import com.franchesco.reservados.model.Separador;
import com.franchesco.reservados.repository.SeparadorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SeparadorService {

    private final SeparadorRepository separadorRepository;

    public List<Separador> obtenerPorEspacio(Long espacioId) {
        return separadorRepository.findByEspacioId(espacioId);
    }

    public Separador crear(Separador separador) {
        return separadorRepository.save(separador);
    }

    public void eliminar(Long id) {
        separadorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Separador no encontrado"));
        separadorRepository.deleteById(id);
    }
}
