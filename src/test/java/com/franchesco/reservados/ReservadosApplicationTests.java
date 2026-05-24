package com.franchesco.reservados;

import com.franchesco.reservados.config.JwtUtil;
import com.franchesco.reservados.controller.MesaController;
import com.franchesco.reservados.controller.ReservaController;
import com.franchesco.reservados.controller.UsuarioController;
import com.franchesco.reservados.service.MesaService;
import com.franchesco.reservados.service.ReservaService;
import com.franchesco.reservados.service.UsuarioService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class ReservadosApplicationTests {

    @Autowired
    private ApplicationContext context;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Test
    void contextLoads() {
        // Este test apunta al arranque general de Spring Boot.
        // Si falla, significa que la aplicacion no puede iniciar correctamente:
        // puede haber errores de configuracion, beans rotos, dependencias mal conectadas
        // o problemas al crear el contexto principal de ReservadosApplication.
        assertThat(context).isNotNull();
    }

    @Test
    void cargaServiciosPrincipalesDelBackend() {
        // Este test apunta a la capa service.
        // Comprueba que Spring puede crear los servicios principales que contienen
        // la logica de negocio de reservas, mesas y usuarios.
        // Si alguno falla, normalmente hay un problema en sus dependencias:
        // repository, configuracion, constructor o anotaciones como @Service.
        assertThat(context.getBean(ReservaService.class)).isNotNull();
        assertThat(context.getBean(MesaService.class)).isNotNull();
        assertThat(context.getBean(UsuarioService.class)).isNotNull();
    }

    @Test
    void cargaControladoresPrincipalesDelBackend() {
        // Este test apunta a la capa controller.
        // Comprueba que las entradas REST principales existen dentro del contexto:
        // reservas, mesas y usuarios. No prueba endpoints concretos, solo verifica
        // que Spring los detecta como controllers disponibles para recibir peticiones.
        assertThat(context.getBean(ReservaController.class)).isNotNull();
        assertThat(context.getBean(MesaController.class)).isNotNull();
        assertThat(context.getBean(UsuarioController.class)).isNotNull();
    }

    @Test
    void cargaConfiguracionDeSeguridad() {
        // Este test apunta a la configuracion de seguridad.
        // SecurityFilterChain representa la cadena por donde pasan las peticiones HTTP
        // antes de llegar a los controllers. JwtUtil representa la utilidad que firma
        // y valida tokens JWT para login y rutas protegidas.
        assertThat(context.getBean(SecurityFilterChain.class)).isNotNull();
        assertThat(context.getBean(JwtUtil.class)).isNotNull();
    }

    @Test
    void passwordEncoderHasheaYValidaPassword() {
        // Este test apunta al bean BCryptPasswordEncoder definido en SecurityConfig.
        // Verifica dos cosas importantes:
        // 1. La contrasena no se guarda como texto plano.
        // 2. El hash generado permite validar la contrasena original.
        String hash = passwordEncoder.encode("123456");

        assertThat(hash).isNotEqualTo("123456");
        assertThat(passwordEncoder.matches("123456", hash)).isTrue();
        assertThat(passwordEncoder.matches("otra-password", hash)).isFalse();
    }
}
