/*
 * Service para separadores del mapa.
 * Mantiene la misma separacion por capas que el resto del backend aunque su logica sea sencilla.
 */
package com.franchesco.reservados.service;

import com.franchesco.reservados.model.Separador;
import com.franchesco.reservados.repository.SeparadorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SeparadorService {

    private static final int GRID_COLS = 12;
    private static final int GRID_ROWS = 8;

    private final SeparadorRepository separadorRepository;

    public List<Separador> obtenerPorEspacio(Long espacioId) {
        return separadorRepository.findByEspacioId(espacioId);
    }

    private void validarSeparador(Integer posX, Integer posY, Separador.Orientacion orientacion, Integer longitud) {
        if (posX == null || posY == null)
            throw new IllegalArgumentException("Las coordenadas de posición son obligatorias");
        if (longitud == null || longitud < 1)
            throw new IllegalArgumentException("La longitud debe ser al menos 1");

        boolean esH = orientacion == Separador.Orientacion.HORIZONTAL;
        int maxX = esH ? GRID_COLS - longitud : GRID_COLS - 1;
        int maxY = esH ? GRID_ROWS - 1 : GRID_ROWS - longitud;

        if (posX < 0 || posX > maxX || posY < 0 || posY > maxY)
            throw new IllegalArgumentException(
                    "Separador fuera de los límites del mapa en esa orientación/longitud");
    }

    public Separador crear(Separador separador) {
        validarSeparador(separador.getPosX(), separador.getPosY(),
                separador.getOrientacion(), separador.getLongitud());
        return separadorRepository.save(separador);
    }

    public Separador actualizarPosicion(Long id, Integer posX, Integer posY) {
        Separador sep = separadorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Separador no encontrado"));
        validarSeparador(posX, posY, sep.getOrientacion(), sep.getLongitud());
        sep.setPosX(posX);
        sep.setPosY(posY);
        return separadorRepository.save(sep);
    }

    public void eliminar(Long id) {
        separadorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Separador no encontrado"));
        separadorRepository.deleteById(id);
    }
}
