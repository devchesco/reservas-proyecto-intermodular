# TODO — Completar API REST Reservados

## Fase 1 — Security

- [x] **T1** Crear `config/SecurityConfig.java`
  - CSRF off, permitAll, @Bean BCryptPasswordEncoder
  - ✅ Verificar: `curl http://localhost:8082/api/reservas` → 200

---

## Fase 2 — Mesa

- [x] **T2** Modificar `repository/MesaRepository.java`
  - Añadir `findByZona` y `findByZonaAndCapacidadGreaterThanEqual`

- [x] **T3** Crear `service/MesaService.java`
  - 6 métodos según spec
  - Regla: bloquear RESERVADA si mesa ya está OCUPADA o RESERVADA

- [x] **T4** Crear `controller/MesaController.java`
  - 6 endpoints en `/api/mesas`

- [ ] **✅ CHECKPOINT Mesa**
  ```bash
  curl http://localhost:8082/api/mesas
  curl -X POST http://localhost:8082/api/mesas -H "Content-Type: application/json" -d '{"numero":1,"capacidad":4,"zona":"TERRAZA"}'
  curl "http://localhost:8082/api/mesas/filtrar?zona=TERRAZA&capacidadMinima=4"
  curl -X PUT "http://localhost:8082/api/mesas/1/estado?nuevoEstado=OCUPADA"
  curl -X PUT "http://localhost:8082/api/mesas/1/estado?nuevoEstado=RESERVADA"  # debe fallar
  ```

---

## Fase 3 — Usuario

- [x] **T5** Crear `service/UsuarioService.java`
  - 5 métodos según spec
  - BCrypt para hashear y verificar
  - Limpiar password antes de retornar

- [x] **T6** Crear `controller/UsuarioController.java`
  - 5 endpoints en `/api/usuarios`
  - Login recibe `Map<String, String>`

- [ ] **✅ CHECKPOINT Usuario**
  ```bash
  curl -X POST http://localhost:8082/api/usuarios/registro -H "Content-Type: application/json" -d '{"nombre":"Juan","email":"juan@test.com","password":"1234","telefono":"600000000"}'
  curl -X POST http://localhost:8082/api/usuarios/login -H "Content-Type: application/json" -d '{"email":"juan@test.com","password":"1234"}'
  curl http://localhost:8082/api/usuarios
  ```
