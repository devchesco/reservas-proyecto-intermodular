/*
 * Controller REST de usuarios.
 * LoginPage, RegistroPage y AuthContext del frontend dependen de esta API.
 */
package com.franchesco.reservados.controller;

import com.franchesco.reservados.dto.LoginResponse;
import com.franchesco.reservados.dto.UsuarioResponse;
import com.franchesco.reservados.model.Usuario;
import com.franchesco.reservados.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    // Rate limiting simple en memoria: máx 10 intentos por IP en ventana de 15 min
    private final ConcurrentHashMap<String, AtomicInteger> intentos = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> bloqueados = new ConcurrentHashMap<>();
    private static final int MAX_INTENTOS = 10;
    private static final long VENTANA_MS = 15 * 60 * 1000L;

    @PostMapping("/registro")
    public UsuarioResponse registrar(@RequestBody Usuario usuario) {
        return UsuarioResponse.from(usuarioService.registrar(usuario));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> credenciales,
            @RequestHeader(value = "X-Forwarded-For", required = false) String forwarded,
            jakarta.servlet.http.HttpServletRequest request) {

        String ip = forwarded != null ? forwarded.split(",")[0].trim() : request.getRemoteAddr();

        // Verificar bloqueo activo
        Long bloqueadoHasta = bloqueados.get(ip);
        if (bloqueadoHasta != null) {
            if (System.currentTimeMillis() < bloqueadoHasta) {
                long restanteSeg = (bloqueadoHasta - System.currentTimeMillis()) / 1000;
                return ResponseEntity.status(429)
                        .body(Map.of("error", "Demasiados intentos fallidos. Espera " + restanteSeg + " segundos."));
            }
            bloqueados.remove(ip);
            intentos.remove(ip);
        }

        try {
            LoginResponse resp = usuarioService.login(
                    credenciales.get("email"),
                    credenciales.get("password")
            );
            intentos.remove(ip); // reset en login exitoso
            return ResponseEntity.ok(resp);
        } catch (RuntimeException e) {
            int cuenta = intentos
                    .computeIfAbsent(ip, k -> new AtomicInteger(0))
                    .incrementAndGet();
            // Al superar el maximo se devuelve 429, indicando exceso de intentos y no credenciales invalidas normales.
            if (cuenta >= MAX_INTENTOS) {
                bloqueados.put(ip, System.currentTimeMillis() + VENTANA_MS);
                intentos.remove(ip);
                return ResponseEntity.status(429)
                        .body(Map.of("error", "Cuenta bloqueada temporalmente por exceso de intentos fallidos."));
            }
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public List<UsuarioResponse> obtenerTodos() {
        return usuarioService.obtenerTodos().stream()
                .map(UsuarioResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> obtenerPorId(@PathVariable Long id) {
        return usuarioService.obtenerPorId(id)
                .map(u -> ResponseEntity.ok(UsuarioResponse.from(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> actualizarPerfil(
            @PathVariable Long id,
            @RequestBody Usuario datosNuevos) {
        try {
            return ResponseEntity.ok(UsuarioResponse.from(usuarioService.actualizarPerfil(id, datosNuevos)));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
