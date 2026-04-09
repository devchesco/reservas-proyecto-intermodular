# SPEC — Mapa Visual de Sala con Espacios y Drag & Drop

**Versión:** 3.1  
**Fecha:** 2026-04-09  
**Estado:** Pendiente de aprobación

> v2.0 (refactorización frontend) completada.  
> Esta versión cubre: entidad Espacio, mapa visual por espacio y drag & drop.

---

## 1. Objetivo

Añadir al sistema el concepto de **Espacio** (sala, terraza, planta…) para que cada restaurante pueda gestionar múltiples zonas independientes. Cada espacio tiene su propio mapa visual interactivo donde el personal puede:

- Distribuir mesas arrastrándolas a cualquier celda del grid
- Añadir separadores visuales para delimitar sub-zonas
- Ver el estado de cada mesa de un vistazo (color por estado)
- Cambiar el estado de una mesa desde un panel lateral

La navegación entre espacios se hace con tabs en la parte superior de `MesasPage`.

---

## 2. Modelo de datos final

```
Espacio
  id, nombre, descripcion, capacidadTotal, activo

Mesa  (ya existe — se extiende)
  ... campos actuales ...
  posX, posY        ← nuevo (posición en el grid del espacio)
  espacio_id  FK    ← nuevo (pertenece a un espacio)

Separador  (nuevo)
  id, posX, posY, orientacion, longitud
  espacio_id  FK    ← pertenece a un espacio

Reserva  (sin cambios)
```

**Relaciones:**
- `Espacio` → `Mesa`: uno a muchos (`@OneToMany`)
- `Espacio` → `Separador`: uno a muchos (`@OneToMany`)
- `Mesa` → `Espacio`: muchos a uno (`@ManyToOne`, `espacio_id` NOT NULL)
- `Separador` → `Espacio`: muchos a uno (`@ManyToOne`, `espacio_id` NOT NULL)

---

## 3. Cambios en el backend

### 3.1 Nueva entidad `Espacio.java`

```java
@Entity @Data @Table(name = "espacios")
public class Espacio {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    private String descripcion;

    private Integer capacidadTotal;

    private Boolean activo = true;
}
```

### 3.2 Stack completo de `Espacio`

| Capa | Métodos |
|---|---|
| `EspacioRepository` | JPA por defecto + `findByActivoTrue()` |
| `EspacioService` | `obtenerTodos()`, `obtenerActivos()`, `obtenerPorId(Long)`, `crear(Espacio)`, `actualizar(Long, Espacio)`, `desactivar(Long)` |
| `EspacioController` base URL `/api/espacios` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `DELETE /{id}` → desactiva (activo=false), no borra |

> Nunca borrar un espacio físicamente — solo `activo = false`. Lanza excepción si se intenta eliminar un espacio con mesas asignadas.

### 3.3 Cambios en `Mesa.java`

```java
// Añadir:
private Integer posX;    // columna en el grid (0-based, nullable)
private Integer posY;    // fila en el grid (0-based, nullable)

@ManyToOne
@JoinColumn(name = "espacio_id")
private Espacio espacio;
```

### 3.4 Cambios en `MesaController` / `MesaService`

**Nuevo endpoint:**
```
PUT /api/mesas/{id}/posicion
Body: { "posX": 3, "posY": 5 }
→ Actualiza solo posX y posY. Responde la mesa actualizada.
```

**Endpoint existente modificado:**
```
GET /api/mesas  →  acepta query param opcional ?espacioId=1
                   sin param: devuelve todas
                   con param: devuelve solo las de ese espacio
```

### 3.5 Nueva entidad `Separador.java`

```java
@Entity @Data @Table(name = "separadores")
public class Separador {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer posX;

    @Column(nullable = false)
    private Integer posY;

    @Enumerated(EnumType.STRING)
    private Orientacion orientacion = Orientacion.HORIZONTAL;

    @Column(nullable = false)
    private Integer longitud = 1;

    @ManyToOne
    @JoinColumn(name = "espacio_id", nullable = false)
    private Espacio espacio;

    public enum Orientacion { HORIZONTAL, VERTICAL }
}
```

### 3.6 Stack completo de `Separador`

| Capa | Métodos |
|---|---|
| `SeparadorRepository` | JPA + `findByEspacioId(Long)` |
| `SeparadorService` | `obtenerPorEspacio(Long)`, `crear(Separador)`, `eliminar(Long)` |
| `SeparadorController` base URL `/api/separadores` | `GET /?espacioId=1`, `POST /`, `DELETE /{id}` |

---

## 4. Cambios en el frontend

### 4.1 Instalación

```bash
npm install @dnd-kit/core @dnd-kit/utilities
```

### 4.2 Estructura de carpetas nueva y modificada

```
src/
├── components/
│   ├── common/
│   │   └── Navbar.jsx            # añadir enlace a /espacios
│   ├── espacios/
│   │   └── EspacioForm.jsx       # formulario crear/editar espacio
│   ├── mapa/
│   │   ├── MapaCanvas.jsx        # DndContext + grid + celdas
│   │   ├── MesaMapa.jsx          # cuadrado draggable
│   │   ├── SeparadorMapa.jsx     # bloque/línea visual
│   │   ├── PanelDetalleMesa.jsx  # panel lateral al clic
│   │   ├── CeldaVacia.jsx        # menú contextual en celda libre
│   │   └── SelectorVista.jsx     # Lista | Mapa | Mixta
│   ├── mesas/                    # sin cambios
│   └── reservas/                 # sin cambios
│
├── hooks/
│   ├── useEspacios.js            # nuevo
│   ├── useMesas.js               # añadir: actualizarPosicionMesa, filtro por espacioId
│   ├── useSeparadores.js         # nuevo
│   └── useReservas.js            # sin cambios
│
├── pages/
│   ├── EspaciosPage.jsx          # nueva — CRUD de espacios
│   ├── MesasPage.jsx             # modificada — tabs de espacio + selector de vista
│   └── ReservasPage.jsx          # sin cambios
│
└── router/
    └── AppRouter.jsx             # añadir ruta /espacios
```

---

## 5. Especificación por módulo (frontend)

### 5.1 `hooks/useEspacios.js`

```js
// Retorna:
{
  espacios,           // array de todos los espacios activos
  loading,
  error,
  crearEspacio,       // (datos) → POST /api/espacios
  actualizarEspacio,  // (id, datos) → PUT /api/espacios/{id}
  desactivarEspacio,  // (id) → DELETE /api/espacios/{id}
}
```

### 5.2 `hooks/useMesas.js` — cambios

```js
// Nuevos métodos / parámetros:
useMesas(espacioId)               // filtra por espacio: GET /api/mesas?espacioId=X
actualizarPosicionMesa(id, posX, posY)  // PUT /api/mesas/{id}/posicion
```

### 5.3 `hooks/useSeparadores.js`

```js
useSeparadores(espacioId)  // GET /api/separadores?espacioId=X al montar

// Retorna:
{
  separadores,
  loading,
  error,
  crearSeparador,      // (datos) → POST /api/separadores
  eliminarSeparador,   // (id) → DELETE /api/separadores/{id}
}
```

### 5.4 `pages/EspaciosPage.jsx`

- Lista todos los espacios activos en cards (nombre, descripción, capacidad, estado activo/inactivo)
- `EspacioForm` para crear nuevo espacio
- Botón "Editar" inline por card → mismo formulario en modo edición
- Botón "Desactivar" con confirmación (no borra, solo marca inactivo)
- Enlace/botón "Ver mapa" → navega a `/mesas` con ese espacio preseleccionado

### 5.5 `pages/MesasPage.jsx` — estructura actualizada

```
┌─────────────────────────────────────────────────────┐
│  [Terraza Norte] [Planta 1] [Sala VIP]  + Nuevo     │  ← tabs de espacio
├─────────────────────────────────────────────────────┤
│  [Lista]  [Mapa]  [Mixta]                           │  ← selector de vista
├─────────────────────────────────────────────────────┤
│                                                     │
│   Contenido según vista y espacio seleccionado      │
│                                                     │
└─────────────────────────────────────────────────────┘
```

- Si no hay espacios creados → mensaje "Crea un espacio primero" con botón a `/espacios`
- El espacio activo se guarda en estado local (primer espacio activo por defecto)
- Al cambiar de espacio: se recargan mesas y separadores del nuevo espacio

### 5.6 Grid del canvas

| Constante | Valor | Descripción |
|---|---|---|
| `CELL_SIZE` | `64` px | Tamaño de cada celda |
| `GRID_COLS` | `12` | Columnas por defecto |
| `GRID_ROWS` | `8` | Filas por defecto |

- Posiciones guardadas como índices enteros (0-based), nunca píxeles
- El canvas convierte: `posición_px = índice * CELL_SIZE`
- Al soltar: clampear dentro de `[0, GRID_COLS-1]` × `[0, GRID_ROWS-1]`
- Mesas sin `posX`/`posY`: visibles en Vista Lista, no en el Mapa (badge "Sin colocar")

### 5.7 `MapaCanvas.jsx`

```
Props: { mesas, separadores, onMoverMesa, onClickMesa, onClickCeldaVacia }

- Fondo: CSS grid con líneas sutiles, colores alternos tipo tablero (muy bajo contraste)
- <DndContext onDragEnd={handleDragEnd}>
    → <MesaMapa> por cada mesa con posX/posY definidos
    → <SeparadorMapa> por cada separador
    → <CeldaVacia> en celdas libres (sin mesa ni separador)

handleDragEnd:
  nuevaPosX = clamp(round((mesa.posX * CELL_SIZE + delta.x) / CELL_SIZE), 0, GRID_COLS-1)
  nuevaPosY = clamp(round((mesa.posY * CELL_SIZE + delta.y) / CELL_SIZE), 0, GRID_ROWS-1)
  → onMoverMesa(id, nuevaPosX, nuevaPosY)
```

### 5.8 `MesaMapa.jsx`

```
Props: { mesa, onClick }
- 56×56 px (8px de margen dentro de la celda de 64px)
- position: absolute en el canvas, top/left calculados desde posX/posY
- Fondo según estado (colors de theme.js)
- Número de mesa centrado, bold
- tooltip (title): "Mesa X — ZONA — ESTADO"
- useDraggable({ id: mesa.id }) de @dnd-kit/core
- onClick sin arrastre → abre PanelDetalleMesa
- cursor: grab / grabbing
```

### 5.9 `SeparadorMapa.jsx`

```
Props: { separador, onEliminar }
- HORIZONTAL: (longitud * 64)px ancho × 8px alto
- VERTICAL:   8px ancho × (longitud * 64)px alto
- Color: colors.border, posicionado absolute en el canvas
- Botón × visible en hover → llama a onEliminar(separador.id)
```

### 5.10 `PanelDetalleMesa.jsx`

```
Props: { mesa, onCambiarEstado, onCerrar }
- Panel lateral de 280px, fijo a la derecha del canvas
- Muestra: número, espacio, zona, capacidad, estado
- Selector de estado → llama a onCambiarEstado(id, estado)
- Botón cerrar → mesa = null
- Si mesa === null: panel colapsado (ancho 0 o display none)
```

### 5.11 `CeldaVacia.jsx`

```
Props: { posX, posY, onClickCelda }
- Área absoluta del tamaño de una celda, invisible por defecto
- Hover: fondo sutil (colors.surfaceAlt al 30%)
- Click → onClickCelda(posX, posY)
  MesasPage muestra menú contextual inline:
    [ + Añadir mesa aquí ]   → MesaForm con posX/posY pre-rellenados
    [ + Añadir separador ]   → form inline: orientación + longitud
```

### 5.12 `SelectorVista.jsx`

```
Props: { vista, onChange }
- 3 botones: "Lista" | "Mapa" | "Mixta"
- Activo: fondo colors.surfaceAlt, texto colors.accent
```

### 5.13 `EspacioForm.jsx`

```
Props: { espacio (null = crear, objeto = editar), onSuccess }
- Campos: nombre (required), descripcion, capacidadTotal (número)
- Validación: nombre no vacío
- POST o PUT según si espacio tiene id
```

---

## 6. Navegación final

```
Navbar: [Reservas]  [Mesas]  [Espacios]

/reservas   → ReservasPage   (sin cambios)
/mesas      → MesasPage      (tabs de espacio + 3 vistas)
/espacios   → EspaciosPage   (CRUD de espacios)
```

---

## 7. Flujos principales

### Flujo A — Mover mesa en el mapa
1. Usuario arrastra `MesaMapa` → suelta en celda destino
2. `handleDragEnd` calcula `(nuevaPosX, nuevaPosY)` con clamp
3. `actualizarPosicionMesa(id, nuevaPosX, nuevaPosY)` → `PUT /api/mesas/{id}/posicion`
4. Hook recarga mesas del espacio → mesa aparece en nueva posición

### Flujo B — Cambiar estado desde el mapa
1. Click en `MesaMapa` → `PanelDetalleMesa` se abre
2. Usuario cambia selector de estado
3. `cambiarEstadoMesa(id, nuevoEstado)` → `PUT /api/mesas/{id}/estado`
4. Hook recarga → color actualizado en el mapa

### Flujo C — Añadir separador
1. Click en celda vacía → menú contextual
2. "Añadir separador" → form inline (orientación + longitud)
3. `crearSeparador({ posX, posY, orientacion, longitud, espacio: { id: espacioActivo } })`
4. `POST /api/separadores` → separador aparece en el mapa

### Flujo D — Cambiar de espacio
1. Click en tab de espacio en `MesasPage`
2. `setEspacioActivo(espacio)`
3. `useMesas(espacioActivo.id)` y `useSeparadores(espacioActivo.id)` recargan
4. Canvas se repinta con las mesas y separadores del nuevo espacio

---

## 8. Testing (fase futura)

| Qué testear | Tipo | Prioridad |
|---|---|---|
| `useEspacios` — CRUD completo | Unit (hook) | Alta |
| `useMesas(espacioId)` — filtra correctamente | Unit (hook) | Alta |
| `handleDragEnd` — calcula celda con clamp correcto | Unit | Alta |
| `MesasPage` — cambia de espacio recarga datos | Component | Media |
| `EspacioForm` — validación nombre vacío | Component | Media |
| `PanelDetalleMesa` — abre/cierra correctamente | Component | Media |

---

## 9. Límites

### Siempre hacer
- Posiciones guardadas como índices de celda (enteros), nunca píxeles
- Clampear posición dentro del grid al soltar un arrastre
- Mesas sin posición: visibles en Lista, ocultas en Mapa con badge "Sin colocar"
- Borrado de espacio = desactivar (`activo = false`), nunca `DELETE` físico
- Colores siempre desde `theme.js`

### Preguntar antes de
- Cambiar `CELL_SIZE`, `GRID_COLS` o `GRID_ROWS`
- Añadir `@dnd-kit/sortable` (es diferente a `@dnd-kit/core`)
- Hacer que una mesa pueda pertenecer a múltiples espacios
- Modificar `Reserva.java` para añadir FK a `Espacio`

### Nunca hacer
- Guardar posiciones en píxeles en el backend
- Llamar a `api.js` directamente desde componentes del mapa
- Borrar un `Espacio` físicamente de la base de datos
- Añadir lógica de arrastre fuera de `MapaCanvas`

---

## 10. Orden de implementación

```
Backend:
[ ] 1.  Espacio.java + EspacioRepository
[ ] 2.  EspacioService + EspacioController  (GET, POST, PUT, DELETE→desactivar)
[ ] 3.  Mesa.java: añadir posX, posY, espacio (ManyToOne)
[ ] 4.  MesaService: actualizar filtro por espacioId + método actualizarPosicion
[ ] 5.  MesaController: GET ?espacioId + PUT /{id}/posicion
[ ] 6.  Separador.java + SeparadorRepository
[ ] 7.  SeparadorService + SeparadorController
[ ] 8.  Verificar backend completo con curl

Frontend:
[ ] 9.  npm install @dnd-kit/core @dnd-kit/utilities
[ ] 10. useEspacios.js
[ ] 11. useMesas.js — añadir espacioId + actualizarPosicionMesa
[ ] 12. useSeparadores.js
[ ] 13. AppRouter.jsx — añadir ruta /espacios
[ ] 14. Navbar.jsx — añadir enlace Espacios
[ ] 15. EspacioForm.jsx
[ ] 16. EspaciosPage.jsx
[ ] 17. SelectorVista.jsx
[ ] 18. MesaMapa.jsx
[ ] 19. MapaCanvas.jsx
[ ] 20. PanelDetalleMesa.jsx
[ ] 21. SeparadorMapa.jsx
[ ] 22. CeldaVacia.jsx
[ ] 23. MesasPage.jsx — tabs de espacio + 3 vistas
```