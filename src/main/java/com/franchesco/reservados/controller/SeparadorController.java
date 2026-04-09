package com.franchesco.reservados.controller;

import com.franchesco.reservados.model.Separador;
import com.franchesco.reservados.service.SeparadorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/separadores")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SeparadorController {

    private final SeparadorService separadorService;

    @GetMapping
    public List<Separador> obtenerPorEspacio(@RequestParam Long espacioId) {
        return separadorService.obtenerPorEspacio(espacioId);
    }

    @PostMapping
    public Separador crear(@RequestBody Separador separador) {
        return separadorService.crear(separador);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        separadorService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
