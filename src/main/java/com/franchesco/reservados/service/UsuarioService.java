/*
 * Service de usuarios y autenticacion.
 * Encapsula registro, login, hash de contrasenas y generacion de token JWT.
 */
package com.franchesco.reservados.service;

import com.franchesco.reservados.config.JwtUtil;
import com.franchesco.reservados.dto.LoginResponse;
import com.franchesco.reservados.model.Usuario;
import com.franchesco.reservados.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public Usuario registrar(Usuario usuario) {
        if (usuarioRepository.existsByEmail(usuario.getEmail())) {
            throw new RuntimeException("Ya existe un usuario con ese email");
        }
        // Decision de producto actual: Reservados no distingue clientes finales
        // dentro del panel interno; todo usuario registrado actua como encargado.
        // Se conserva el enum CLIENTE para una posible evolucion futura.
        usuario.setRol(Usuario.Rol.ADMIN);
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        return usuarioRepository.save(usuario);
    }

    public LoginResponse login(String email, String password) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No existe un usuario con ese email"));

        if (!passwordEncoder.matches(password, usuario.getPassword())) {
            throw new RuntimeException("Contraseña incorrecta");
        }

        if (usuario.getRol() != Usuario.Rol.ADMIN) {
            // Usuarios creados antes de esta decision pueden seguir en BD como CLIENTE.
            // Al iniciar sesion se normalizan a ADMIN para que el JWT y el frontend
            // permitan gestionar mesas, reservas, espacios y mapa visual.
            usuario.setRol(Usuario.Rol.ADMIN);
            usuario = usuarioRepository.save(usuario);
        }

        String token = jwtUtil.generarToken(usuario);
        return LoginResponse.of(token, usuario);
    }

    public List<Usuario> obtenerTodos() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> obtenerPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Usuario actualizarPerfil(Long id, Usuario datosNuevos) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        usuario.setNombre(datosNuevos.getNombre());
        usuario.setTelefono(datosNuevos.getTelefono());
        return usuarioRepository.save(usuario);
    }
}
