/*
 * Entidad de usuario del sistema.
 * Se usa para registro, login y control basico de roles dentro del backend.
 */
package com.franchesco.reservados.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "usuarios")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    // Email unico porque sirve como credencial principal de acceso.
    @Column(nullable = false, unique = true)
    private String email;

    // La contrasena se almacena hasheada desde UsuarioService.
    @Column(nullable = false)
    private String password;

    private String telefono;

    @Enumerated(EnumType.STRING)
    private Rol rol = Rol.ADMIN;

    @Column(nullable = false)
    private Boolean activo = true;

    public enum Rol {
        ADMIN, CLIENTE
    }
}
