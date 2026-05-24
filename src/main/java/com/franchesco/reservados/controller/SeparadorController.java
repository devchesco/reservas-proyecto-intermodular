/*
 * Controller REST de separadores del mapa.
 * Da soporte a la edicion visual del plano desde React.
 */
package com.franchesco.reservados.controller;

import com.franchesco.reservados.model.Separador;
import com.franchesco.reservados.service.SeparadorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/separadores")
@RequiredArgsConstructor
public class SeparadorController {

    private final SeparadorService separadorService;

    @GetMapping
    public List<Separador> obtenerPorEspacio(@RequestParam Long espacioId) {
        return separadorService.obtenerPorEspacio(espacioId);
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping
    public Separador crear(@RequestBody Separador separador) {
        return separadorService.crear(separador);
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}/posicion")
    public ResponseEntity<Separador> actualizarPosicion(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, Integer> body) {
        return ResponseEntity.ok(
                separadorService.actualizarPosicion(id, body.get("posX"), body.get("posY"))
        );
    }

    @PreAuthorize("isAuthenticated()")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        separadorService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
