/*
 * Archivo Java de configuracion del backend.
 * Define las reglas globales de seguridad: CORS, rutas publicas, rutas privadas,
 * politica sin sesion y uso del filtro JWT.
 *
 * Este archivo actua como porteria de la API: toda peticion pasa por aqui antes
 * de llegar a controllers y services.
 */
package com.franchesco.reservados.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    // Filtro propio que intentara autenticar la peticion usando el token JWT.
    private final JwtFilter jwtFilter;

    @Value("${app.public.allowed-origins:*}")
    private String publicAllowedOrigins;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        // Cadena principal de seguridad de Spring Security.
        http
            .cors(cors -> cors.configurationSource(corsSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) ->
                        writeSecurityError(response, request, HttpStatus.UNAUTHORIZED, "No estas autenticado."))
                .accessDeniedHandler((request, response, accessDeniedException) ->
                        writeSecurityError(response, request, HttpStatus.FORBIDDEN, "No tienes permisos para realizar esta accion."))
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.POST, "/api/usuarios/login", "/api/usuarios/registro").permitAll()
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/api/public/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    private void writeSecurityError(
            HttpServletResponse response,
            HttpServletRequest request,
            HttpStatus status,
            String message) throws IOException {
        // Los errores que nacen dentro de Spring Security no siempre pasan por
        // GlobalExceptionHandler. Por eso se escribe aqui el mismo formato JSON
        // que consume el frontend con errorHandler.js.
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        String body = """
                {"status":%d,"message":"%s","error":"%s","timestamp":"%s","path":"%s"}
                """.formatted(
                status.value(),
                message,
                message,
                LocalDateTime.now(),
                request.getRequestURI()
        );
        response.getWriter().write(body);
    }

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        // BCrypt se usa para almacenar contrasenas hasheadas.
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsSource() {
        // CORS general para rutas autenticadas
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        // CORS específico para rutas públicas (orígenes configurables por env)
        CorsConfiguration publicConfig = new CorsConfiguration();
        List<String> origenes = publicAllowedOrigins.equals("*")
                ? List.of("*")
                : Arrays.asList(publicAllowedOrigins.split(","));
        publicConfig.setAllowedOriginPatterns(origenes);
        publicConfig.setAllowedMethods(List.of("GET", "POST", "OPTIONS"));
        publicConfig.setAllowedHeaders(List.of("*"));
        publicConfig.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/public/**", publicConfig);
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
