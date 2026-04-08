#  Sistema de Reservas de Restaurante

## Descripción
API REST desarrollada en Spring Boot para la gestión de reservas, mesas y usuarios en un restaurante.

---

## Tecnologías utilizadas
- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- Maven
- Lombok
- Claude Code 
- Agent y Agent Skills

---

## Arquitectura
El proyecto sigue una arquitectura en capas:

- **Controller** endpoints con REST
- **Service**  lógica de negocio
- **Repository**  acceso a datos (JPA)
- **Model**  entidades

---

## Funcionalidades De la app

### Reservas
- Crear reserva
- Consultar reservas
- Confirmar y cancelar

### Mesas
- Listar mesas
- Crear mesa
- Filtrar por zona y capacidad
- Cambiar estado (LIBRE, OCUPADA, RESERVADA)

### Usuarios
- Registro de usuarios
- Login
- Gestión de perfil

---

## Endpoints

### Reservas
- `GET /api/reservas`
- `POST /api/reservas`

### Mesas
- `GET /api/mesas`
- `POST /api/mesas`
- `PUT /api/mesas/{id}/estado`

### Usuarios
- `POST /api/usuarios/registro`
- `POST /api/usuarios/login`

---

## Ejecución

```bash
mvn spring-boot:run