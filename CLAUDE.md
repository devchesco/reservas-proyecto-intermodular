# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Build
./mvnw clean package

# Run
./mvnw spring-boot:run

# Run tests
./mvnw test

# Run a single test class
./mvnw test -Dtest=ReservadosApplicationTests

# Skip tests during build
./mvnw clean package -DskipTests
```

## Stack

- Java 21, Spring Boot 3.5.13
- Spring Web, Spring Data JPA, Spring Security, Spring Mail
- MySQL (database: `reservados_db`, port 3306, default user `root`/`1234`)
- Lombok (`@Data`, `@RequiredArgsConstructor` throughout)
- App runs on port **8082**

## Architecture

Layered REST API with three domain entities:

- **`Reserva`** — core entity; tracks date/time, client info, number of guests, notes, and status (`PENDIENTE` → `CONFIRMADA` / `CANCELADA`). New reservations always start as `PENDIENTE`.
- **`Mesa`** — restaurant table with capacity, zone (`INTERIOR`, `TERRAZA`, `BARRA`, `PRIVADO`), and status (`LIBRE`, `OCUPADA`, `RESERVADA`, `FUERA_DE_SERVICIO`).
- **`Usuario`** — app user with roles `ADMIN` / `CLIENTE`.

Currently only `Reserva` has a full Controller → Service → Repository stack wired up. `Mesa` and `Usuario` have repositories but no service or controller yet.

All REST endpoints are under `/api/reservas`. Spring Security is on the classpath but not yet configured (no `SecurityConfig` class exists).

`spring.jpa.hibernate.ddl-auto=update` — Hibernate auto-creates/migrates the schema on startup.

## Metodología de trabajo
- Divide cada tarea en pasos pequeños verificables
- Antes de modificar código existente, explica qué vas a cambiar
- No toques archivos no relacionados con la tarea actual
- Después de cada cambio indica cómo verificarlo
- Prefiere soluciones simples sobre soluciones complejas

## Skills de referencia
Están en `C:/Users/Franchesco/.openclaw/workspace/skills/`
Aplica estas metodologías según la tarea:
- `planning-and-task-breakdown` → dividir tareas
- `test-driven-development` → escribir tests
- `security-and-hardening` → revisar seguridad
- `incremental-implementation` → implementar paso a paso
- `api-and-interface-design` → diseñar endpoints

## Reglas importantes
- Responde siempre en español
- No modificar `application.properties` sin avisar
- No borrar código existente sin confirmación
