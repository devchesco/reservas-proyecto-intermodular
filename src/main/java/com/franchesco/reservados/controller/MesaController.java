/*
 * Controller REST de mesas.
 * Expone endpoints usados por formularios, listas y mapa del frontend React.
 */
package com.franchesco.reservados.controller;

import com.franchesco.reservados.dto.ReservaActivaDTO;
import com.franchesco.reservados.model.Mesa;
import com.franchesco.reservados.service.MesaService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/mesas")
@RequiredArgsConstructor
public class MesaController {

    private final MesaService mesaService;

    @GetMapping
    public List<Mesa> obtenerTodas(@RequestParam(required = false) Long espacioId) {
        // Un solo endpoint sirve tanto para listado completo como filtrado por espacio.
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

    @GetMapping("/disponibles")
    public List<Mesa> disponibles(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime hora,
            @RequestParam int comensales) {
        return mesaService.getMesasDisponibles(fecha, hora, comensales);
    }

    @GetMapping("/filtrar")
    public List<Mesa> filtrar(
            @RequestParam(required = false) Mesa.Zona zona,
            @RequestParam(required = false) Integer capacidadMinima) {
        // Este endpoint expone filtros ligeros sin obligar al frontend a descargarlo todo.
        return mesaService.filtrar(zona, capacidadMinima);
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping
    public Mesa crear(@RequestBody Mesa mesa) {
        return mesaService.crear(mesa);
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}/posicion")
    public ResponseEntity<Mesa> actualizarPosicion(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, Integer> body) {
        // El body trae solo posX y posY, suficiente para persistir la nueva ubicacion.
        return mesaService.obtenerPorId(id)
                .map(m -> ResponseEntity.ok(
                        mesaService.actualizarPosicion(id, body.get("posX"), body.get("posY"))))
                .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}/estado")
    public Mesa actualizarEstado(
            @PathVariable Long id,
            @RequestParam Mesa.EstadoMesa nuevoEstado) {
        // El enum llega como texto y Spring intenta convertirlo automaticamente.
        return mesaService.actualizarEstado(id, nuevoEstado);
    }

    @GetMapping("/{id}/reserva-activa")
    public ResponseEntity<ReservaActivaDTO> getReservaActiva(@PathVariable Long id) {
        return mesaService.getReservaActiva(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @PreAuthorize("isAuthenticated()")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        // No devuelve contenido porque el cliente solo necesita saber si la operacion fue correcta.
        mesaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
