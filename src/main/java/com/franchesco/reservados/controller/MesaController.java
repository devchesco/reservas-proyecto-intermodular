package com.franchesco.reservados.controller;

import com.franchesco.reservados.model.Mesa;
import com.franchesco.reservados.service.MesaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mesas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MesaController {

    private final MesaService mesaService;

    @GetMapping
    public List<Mesa> obtenerTodas(@RequestParam(required = false) Long espacioId) {
        if (espacioId != null) {
            return mesaService.obtenerPorEspacio(espacioId);
        }
        return mesaService.obtenerTodas();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Mesa> obtenerPorId(@PathVariable Long id) {
        return mesaService.obtenerPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/filtrar")
    public List<Mesa> filtrar(
            @RequestParam(required = false) Mesa.Zona zona,
            @RequestParam(required = false) Integer capacidadMinima) {
        return mesaService.filtrar(zona, capacidadMinima);
    }

    @PostMapping
    public Mesa crear(@RequestBody Mesa mesa) {
        return mesaService.crear(mesa);
    }

    @PutMapping("/{id}/posicion")
    public ResponseEntity<Mesa> actualizarPosicion(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, Integer> body) {
        return mesaService.obtenerPorId(id)
                .map(m -> ResponseEntity.ok(
                        mesaService.actualizarPosicion(id, body.get("posX"), body.get("posY"))))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/estado")
    public Mesa actualizarEstado(
            @PathVariable Long id,
            @RequestParam Mesa.EstadoMesa nuevoEstado) {
        return mesaService.actualizarEstado(id, nuevoEstado);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        mesaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}