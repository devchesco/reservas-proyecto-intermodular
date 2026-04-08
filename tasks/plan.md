# Plan de Implementación — Completar API REST Reservados

## Grafo de dependencias

```
[Fase 1] SecurityConfig (+ @Bean BCryptPasswordEncoder)
    │
    ├─→ [Fase 2a] MesaRepository (2 métodos nuevos)
    │       └─→ [Fase 2b] MesaService
    │               └─→ [Fase 2c] MesaController
    │                       └─→ ✅ CHECKPOINT Mesa
    │
    └─→ [Fase 3a] UsuarioService (inyecta BCryptPasswordEncoder)
            └─→ [Fase 3b] UsuarioController
                    └─→ ✅ CHECKPOINT Usuario
```

---

## Fase 1 — SecurityConfig

**Archivo nuevo:** `config/SecurityConfig.java`

- `@Configuration + @EnableWebSecurity`
- CSRF desactivado
- `anyRequest().permitAll()` (sin auth en dev)
- `@Bean BCryptPasswordEncoder` — disponible para Fase 3 sin volver a tocar este archivo

**Verificación:** `curl http://localhost:8082/api/reservas` → 200 OK

---

## Fase 2a — MesaRepository

**Archivo a modificar:** `repository/MesaRepository.java`

Añadir 2 métodos (necesarios para `filtrar` con parámetros opcionales):
```java
List<Mesa> findByZona(Mesa.Zona zona);
List<Mesa> findByZonaAndCapacidadGreaterThanEqual(Mesa.Zona zona, Integer capacidad);
```

---

## Fase 2b — MesaService

**Archivo nuevo:** `service/MesaService.java`

| Método | Regla de negocio |
|--------|-----------------|
| `obtenerTodas()` | — |
| `obtenerPorId(Long)` | orElseThrow si no existe |
| `filtrar(Zona, Integer)` | 4 ramas: ambos / solo zona / solo capacidad / ninguno |
| `crear(Mesa)` | Estado inicial = LIBRE |
| `actualizarEstado(Long, EstadoMesa)` | Bloquea RESERVADA si mesa ya es OCUPADA o RESERVADA |
| `eliminar(Long)` | Verifica existencia antes de borrar |

---

## Fase 2c — MesaController

**Archivo nuevo:** `controller/MesaController.java`

| Verbo | Ruta | Notas |
|-------|------|-------|
| GET | `/api/mesas` | — |
| GET | `/api/mesas/{id}` | 404 si no existe |
| GET | `/api/mesas/filtrar` | `?zona=&capacidadMinima=` opcionales |
| POST | `/api/mesas` | TODO: restringir a ADMIN |
| PUT | `/api/mesas/{id}/estado` | `?nuevoEstado=` como query param |
| DELETE | `/api/mesas/{id}` | 204 No Content |

---

## Fase 3a — UsuarioService

**Archivo nuevo:** `service/UsuarioService.java`

| Método | Regla de negocio |
|--------|-----------------|
| `registrar(Usuario)` | Email único + BCrypt hash + rol=CLIENTE + limpiar password en respuesta |
| `login(String, String)` | BCrypt verify + limpiar password en respuesta |
| `obtenerTodos()` | Limpiar passwords de toda la lista |
| `obtenerPorId(Long)` | orElseThrow + limpiar password |
| `actualizarPerfil(Long, Usuario)` | Solo nombre y teléfono editables |

---

## Fase 3b — UsuarioController

**Archivo nuevo:** `controller/UsuarioController.java`

| Verbo | Ruta | Notas |
|-------|------|-------|
| POST | `/api/usuarios/registro` | Body: Usuario |
| POST | `/api/usuarios/login` | Body: `Map<String,String>` con email y password |
| GET | `/api/usuarios` | TODO: restringir a ADMIN |
| GET | `/api/usuarios/{id}` | 404 si no existe |
| PUT | `/api/usuarios/{id}` | Solo nombre y teléfono |
