/*
 * Repository de usuarios.
 * Se usa sobre todo en registro y autenticacion para buscar por email y validar unicidad.
 */
package com.franchesco.reservados.repository;

import com.franchesco.reservados.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
}
