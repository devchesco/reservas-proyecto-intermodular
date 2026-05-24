/*
 * Controller REST de reservas internas.
 * Lo consume el frontend autenticado para crear, listar y cambiar estado de reservas.
 */
package com.franchesco.reservados.controller;

import com.franchesco.reservados.dto.ReservaActivaDTO;
import com.franchesco.reservados.model.Reserva;
import com.franchesco.reservados.service.ReservaService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reservas")
@RequiredArgsConstructor
public class ReservaController {

    private final ReservaService reservaService;

    @GetMapping
    public List<Reserva> obtenerTodas(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        // Si llega fecha, el listado se acota; si no, se devuelven todas.
        if (fecha != null) {
            return reservaService.obtenerPorFecha(fecha);
        }
        return reservaService.obtenerTodas();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Reserva> obtenerPorId(@PathVariable Long id) {
        return reservaService.obtenerPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Reserva crear(@RequestBody Reserva reserva) {
        // El JSON recibido desde React se convierte aqui en una entidad Reserva.
        return reservaService.crear(reserva);
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}/confirmar")
    public Reserva confirmar(@PathVariable Long id) {
        return reservaService.confirmar(id);
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}/cancelar")
    public Reserva cancelar(@PathVariable Long id) {
        return reservaService.cancelar(id);
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}/no-presentado")
    public Reserva marcarNoShow(@PathVariable Long id) {
        // Expone al frontend la transicion manual a NO_PRESENTADO.
        return reservaService.marcarNoShow(id);
    }

    @GetMapping("/activas/hoy")
    public List<ReservaActivaDTO> activasHoy() {
        return reservaService.obtenerActivasHoy();
    }

    // BUG-004: acepta fecha opcional; sin parámetro usa el día actual del servidor
    @GetMapping("/activas")
    public List<ReservaActivaDTO> activas(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return reservaService.obtenerActivasPorFecha(fecha != null ? fecha : LocalDate.now());
    }

    @PreAuthorize("isAuthenticated()")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        // Igual que en otros DELETE, una respuesta vacia es suficiente para el cliente.
        reservaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
