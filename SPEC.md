# SPEC.md — Sistema de Reservas de Restaurante

## 1. Objetivo

Completar la API REST del sistema de reservas implementando:
1. **SecurityConfig** — deshabilitar autenticación en entorno de desarrollo
2. **Stack de Mesa** — Service + Controller completos
3. **Stack de Usuario** — Service + Controller completos

**Usuarios objetivo:** desarrolladores que consumen la API y administradores del restaurante.

---

## 2. Comandos

```bash
# Compilar
./mvnw clean package -DskipTests

# Ejecutar
./mvnw spring-boot:run

# Tests
./mvnw test

# Test de una clase
./mvnw test -Dtest=MesaServiceTest
```

---

## 3. Estructura del proyecto

```
src/main/java/com/franchesco/reservados/
├── config/
│   └── SecurityConfig.java          ← NUEVO (fase 1)
├── model/
│   ├── Reserva.java                 (NO TOCAR)
│   ├── Mesa.java                    (NO TOCAR)
│   └── Usuario.java                 (NO TOCAR)
├── repository/
│   ├── ReservaRepository.java       (NO TOCAR)
│   ├── MesaRepository.java          (NO TOCAR — puede requerir métodos nuevos)
│   └── UsuarioRepository.java       (NO TOCAR)
├── service/
│   ├── ReservaService.java          (NO TOCAR)
│   ├── MesaService.java             ← NUEVO (fase 2)
│   └── UsuarioService.java          ← NUEVO (fase 3)
└── controller/
    ├── ReservaController.java       (NO TOCAR)
    ├── MesaController.java          ← NUEVO (fase 2)
    └── UsuarioController.java       ← NUEVO (fase 3)
```

---

## 4. Estilo de código

Seguir **exactamente** el patrón de `ReservaService` / `ReservaController`:

- `@Service` + `@RequiredArgsConstructor` en servicios
- `@RestController` + `@RequestMapping` + `@RequiredArgsConstructor` + `@CrossOrigin(origins = "*")` en controladores
- Inyección por constructor vía Lombok (`private final XxxRepository`)
- Nombres de métodos en español (`obtenerTodas`, `crear`, `actualizar`, etc.)
- Errores con `RuntimeException` y mensaje descriptivo en español
- Sin DTOs por ahora — las entidades se usan directamente como request/response

---

## 5. Especificación por fase

---

### FASE 1 — SecurityConfig

**Objetivo:** deshabilitar Spring Security en desarrollo para poder probar los endpoints sin autenticación.

**Archivo a crear:** `config/SecurityConfig.java`

**Comportamiento:**
- Desactivar CSRF
- Permitir todas las peticiones sin autenticación (`permitAll`)
- No desactivar el autocompletado de formularios (sin frameOptions agresivos)

**Criterio de aceptación:**
- `GET /api/reservas` responde 200 sin cabecera `Authorization`
- La app arranca sin errores de configuración de seguridad

---

### FASE 2 — Stack de Mesa

#### MesaRepository (ajustes mínimos si son necesarios)

Métodos ya disponibles:
- `findByEstado(EstadoMesa)` → `List<Mesa>`
- `findByCapacidadGreaterThanEqual(Integer)` → `List<Mesa>`

Método adicional a añadir solo si es necesario:
- `findByZona(Zona)` → `List<Mesa>`
- `findByZonaAndCapacidadGreaterThanEqual(Zona, Integer)` → `List<Mesa>`

#### MesaService

| Método | Descripción | Regla de negocio |
|--------|-------------|-----------------|
| `obtenerTodas()` | Devuelve todas las mesas | — |
| `obtenerPorId(Long id)` | Devuelve una mesa por ID | Lanza excepción si no existe |
| `filtrar(Zona zona, Integer capacidadMinima)` | Filtra mesas por zona y/o capacidad mínima | Ambos parámetros son opcionales |
| `crear(Mesa mesa)` | Crea una nueva mesa | Estado inicial siempre `LIBRE` |
| `actualizarEstado(Long id, EstadoMesa nuevoEstado)` | Cambia el estado de la mesa | Si estado actual es `OCUPADA` o `RESERVADA`, lanza excepción impidiendo nueva reserva |
| `eliminar(Long id)` | Elimina una mesa | Lanza excepción si no existe |

**Regla de negocio clave:** `actualizarEstado` lanza `RuntimeException("La mesa no está disponible")` cuando se intenta marcar como `RESERVADA` una mesa que ya está `OCUPADA` o `RESERVADA`.

#### MesaController

Base URL: `/api/mesas`

| Método HTTP | Ruta | Servicio | Notas |
|-------------|------|----------|-------|
| `GET` | `/api/mesas` | `obtenerTodas()` | — |
| `GET` | `/api/mesas/{id}` | `obtenerPorId(id)` | 404 si no existe |
| `GET` | `/api/mesas/filtrar` | `filtrar(zona, capacidadMinima)` | Query params opcionales: `?zona=TERRAZA&capacidadMinima=4` |
| `POST` | `/api/mesas` | `crear(mesa)` | Solo ADMIN (anotado como TODO hasta que Security esté configurado) |
| `PUT` | `/api/mesas/{id}/estado` | `actualizarEstado(id, estado)` | Query param: `?nuevoEstado=LIBRE` |
| `DELETE` | `/api/mesas/{id}` | `eliminar(id)` | 204 No Content |

---

### FASE 3 — Stack de Usuario

#### UsuarioService

| Método | Descripción | Regla de negocio |
|--------|-------------|-----------------|
| `registrar(Usuario usuario)` | Registra un nuevo cliente | Email único; lanza excepción si ya existe. Rol siempre `CLIENTE`. Contraseña hasheada con BCrypt |
| `login(String email, String password)` | Valida credenciales | Lanza excepción si email no existe o contraseña incorrecta. Devuelve el `Usuario` completo (sin password en respuesta — ver abajo) |
| `obtenerTodos()` | Lista todos los usuarios | Solo para ADMIN |
| `obtenerPorId(Long id)` | Busca un usuario por ID | Lanza excepción si no existe |
| `actualizarPerfil(Long id, Usuario datosNuevos)` | Actualiza nombre y teléfono | Solo permite cambiar `nombre` y `telefono`. No permite cambiar email, password ni rol desde aquí |

**Seguridad de contraseña:** usar `BCryptPasswordEncoder` para hashear en `registrar` y verificar en `login`. Inyectar como `@Bean` en `SecurityConfig`.

**Password en respuesta:** el campo `password` del `Usuario` devuelto en login y listados debe setearse a `null` antes de retornar, para no exponer el hash.

#### UsuarioController

Base URL: `/api/usuarios`

| Método HTTP | Ruta | Servicio | Notas |
|-------------|------|----------|-------|
| `POST` | `/api/usuarios/registro` | `registrar(usuario)` | Abierto a todos |
| `POST` | `/api/usuarios/login` | `login(email, password)` | Body: `{"email":"...","password":"..."}` |
| `GET` | `/api/usuarios` | `obtenerTodos()` | Solo ADMIN (TODO hasta que Security esté configurado) |
| `GET` | `/api/usuarios/{id}` | `obtenerPorId(id)` | 404 si no existe |
| `PUT` | `/api/usuarios/{id}` | `actualizarPerfil(id, usuario)` | Solo modifica nombre y teléfono |

**Request de login:** usar un record o Map simple `{"email": "...", "password": "..."}` como body (sin entidad separada).

---

## 6. Estrategia de testing

Para cada fase, verificar manualmente con curl o Postman antes de continuar a la siguiente:

### Fase 1
```bash
curl http://localhost:8082/api/reservas
# Debe responder 200 (antes respondía 401 o 403)
```

### Fase 2
```bash
# Listar mesas
curl http://localhost:8082/api/mesas

# Crear mesa
curl -X POST http://localhost:8082/api/mesas \
  -H "Content-Type: application/json" \
  -d '{"numero":1,"capacidad":4,"zona":"TERRAZA"}'

# Filtrar
curl "http://localhost:8082/api/mesas/filtrar?zona=TERRAZA&capacidadMinima=4"

# Actualizar estado
curl -X PUT "http://localhost:8082/api/mesas/1/estado?nuevoEstado=OCUPADA"

# Intentar reservar mesa ocupada (debe fallar con error)
curl -X PUT "http://localhost:8082/api/mesas/1/estado?nuevoEstado=RESERVADA"
```

### Fase 3
```bash
# Registrar usuario
curl -X POST http://localhost:8082/api/usuarios/registro \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Juan","email":"juan@test.com","password":"1234","telefono":"600000000"}'

# Login
curl -X POST http://localhost:8082/api/usuarios/login \
  -H "Content-Type: application/json" \
  -d '{"email":"juan@test.com","password":"1234"}'

# Listar (solo ADMIN en el futuro)
curl http://localhost:8082/api/usuarios
```

---

## 7. Límites (Boundaries)

### Siempre hacer
- Seguir el patrón Service + Controller de `Reserva` exactamente
- Hashear contraseñas con BCrypt antes de guardar
- Responder en español en mensajes de error
- Devolver `ResponseEntity.notFound().build()` cuando un recurso no existe

### Preguntar antes de hacer
- Añadir métodos nuevos al repositorio (más allá de los especificados)
- Modificar `application.properties`
- Añadir dependencias al `pom.xml`
- Cambiar la estructura de las entidades

### Nunca hacer
- Modificar `Reserva.java`, `Mesa.java`, `Usuario.java`
- Modificar `ReservaService.java`, `ReservaController.java`, `ReservaRepository.java`
- Implementar JWT (fuera de alcance por ahora)
- Añadir validaciones con `@Valid` sin haberlo consultado

---

## 8. Orden de implementación

```
[x] Leer y entender el código existente
[ ] Fase 1: SecurityConfig
[ ] Verificar Fase 1 (curl sin auth)
[ ] Fase 2a: MesaRepository (ajustes mínimos)
[ ] Fase 2b: MesaService
[ ] Fase 2c: MesaController
[ ] Verificar Fase 2 (curl completo)
[ ] Fase 3a: SecurityConfig — añadir BCryptPasswordEncoder @Bean
[ ] Fase 3b: UsuarioService
[ ] Fase 3c: UsuarioController
[ ] Verificar Fase 3 (curl completo)
```
