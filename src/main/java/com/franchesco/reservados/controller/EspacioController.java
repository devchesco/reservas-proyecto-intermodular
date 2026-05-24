/*
 * Controller REST de espacios.
 * Recibe peticiones HTTP del frontend y delega la logica real al service.
 */
package com.franchesco.reservados.controller;

import com.franchesco.reservados.model.Espacio;
import com.franchesco.reservados.service.EspacioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/espacios")
@RequiredArgsConstructor
public class EspacioController {

    private final EspacioService espacioService;

    @GetMapping
    public List<Espacio> obtenerTodos() {
        return espacioService.obtenerActivos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Espacio> obtenerPorId(@PathVariable Long id) {
        return espacioService.obtenerPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping
    public Espacio crear(@RequestBody Espacio espacio) {
        return espacioService.crear(espacio);
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}")
    public ResponseEntity<Espacio> actualizar(@PathVariable Long id, @RequestBody Espacio datos) {
        return espacioService.obtenerPorId(id)
                .map(e -> ResponseEntity.ok(espacioService.actualizar(id, datos)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("isAuthenticated()")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> desactivar(@PathVariable Long id) {
        espacioService.desactivar(id);
        return ResponseEntity.noContent().build();
    }
}
