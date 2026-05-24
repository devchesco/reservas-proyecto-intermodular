/*
 * Lienzo principal del mapa.
 * Aqui se dibujan celdas, mesas y separadores, y segun el modo se permite ver,
 * editar o seleccionar elementos.
 */
import { useState } from 'react';
import { DndContext } from '@dnd-kit/core';
import MesaMapa from './MesaMapa';
import SeparadorMapa from './SeparadorMapa';
import CeldaVacia from './CeldaVacia';
import { colors } from '../../styles/theme';

export const CELL_SIZE = 64;
export const GRID_COLS = 12;
export const GRID_ROWS = 8;

function clamp(val, min, max) {
  // Convierte desplazamientos libres del drag en coordenadas discretas de la cuadricula.
  return Math.min(Math.max(Math.round(val), min), max);
}

// estadoMesas: Map<id, { estadoFranja, seleccionable }> — solo en modo "seleccion"
function MapaCanvas({
  // Datos del mapa
  mesas,
  separadores,
  // Modo de trabajo del componente
  modo = 'edicion',         // 'edicion' | 'vista' | 'seleccion'
  estadoMesas = null,       // solo en modo seleccion
  mesaSeleccionadaId = null,// solo en modo seleccion
  // Callbacks hacia la pagina padre
  onMoverMesa,
  onMoverSeparador,
  onClickMesa,
  onSeleccionarMesa,        // solo en modo seleccion
  onClickCeldaVacia,
  onEliminarSeparador,
}) {
  // Se separan mesas colocadas y no colocadas para cubrir tanto la vista como la edicion.
  const mesasColocadas  = mesas.filter((m) => m.posX != null && m.posY != null);
  const mesasSinColocar = mesas.filter((m) => m.posX == null || m.posY == null);

  // Esta estructura permite saber rapidamente que celdas ya estan ocupadas por una mesa.
  const celdaOcupada = new Set(
    mesasColocadas.map((m) => `${m.posX},${m.posY}`)
  );

  const handleDragEnd = ({ active, delta }) => {
    const activeId = String(active.id);

    if (activeId.startsWith('sep-')) {
      const sepId = Number(activeId.replace('sep-', ''));
      const sep = separadores.find((s) => s.id === sepId);
      if (!sep) return;

      const esHorizontal = sep.orientacion === 'HORIZONTAL';
      const lon = sep.longitud || 1;
      const maxX = esHorizontal ? GRID_COLS - lon : GRID_COLS - 1;
      const maxY = esHorizontal ? GRID_ROWS - 1    : GRID_ROWS - lon;

      const nuevaPosX = clamp((sep.posX * CELL_SIZE + delta.x) / CELL_SIZE, 0, maxX);
      const nuevaPosY = clamp((sep.posY * CELL_SIZE + delta.y) / CELL_SIZE, 0, maxY);

      if (nuevaPosX === sep.posX && nuevaPosY === sep.posY) return;

      // Validacion: ninguna celda del span del separador puede estar ocupada por una mesa.
      for (let i = 0; i < lon; i++) {
        const cx = esHorizontal ? nuevaPosX + i : nuevaPosX;
        const cy = esHorizontal ? nuevaPosY : nuevaPosY + i;
        if (celdaOcupada.has(`${cx},${cy}`)) return;
      }

      onMoverSeparador(sepId, nuevaPosX, nuevaPosY);
      return;
    }

    const mesa = mesasColocadas.find((m) => m.id === active.id);
    if (!mesa) return;
    const nuevaPosX = clamp((mesa.posX * CELL_SIZE + delta.x) / CELL_SIZE, 0, GRID_COLS - 1);
    const nuevaPosY = clamp((mesa.posY * CELL_SIZE + delta.y) / CELL_SIZE, 0, GRID_ROWS - 1);

    if (nuevaPosX === mesa.posX && nuevaPosY === mesa.posY) return;

    // Validacion: la celda destino no puede estar ocupada por otra mesa.
    const ocupadaSinYo = new Set(
      mesasColocadas.filter(m => m.id !== mesa.id).map(m => `${m.posX},${m.posY}`)
    );
    if (ocupadaSinYo.has(`${nuevaPosX},${nuevaPosY}`)) return;

    onMoverMesa(mesa.id, nuevaPosX, nuevaPosY);
  };

  const estadoVacio = mesasColocadas.length === 0 && mesasSinColocar.length === 0;
  const hayMejorable = mesasSinColocar.length > 0;

  const Grid = (
    <>
      {/* Caso especial: no hay nada que pintar en este espacio */}
      {estadoVacio && (
        <div style={s.estadoVacio}>
          <p style={{ margin: 0, color: colors.textMuted, fontSize: '14px' }}>
            Este espacio no tiene mesas.
          </p>
          {modo === 'edicion' && (
            <p style={{ margin: '4px 0 0', color: colors.textDisabled, fontSize: '12px' }}>
              Haz clic en una celda vacía para añadir una mesa.
            </p>
          )}
        </div>
      )}

      {hayMejorable && modo === 'edicion' && (
        // Este aviso ayuda a descubrir mesas creadas pero aun no situadas en el plano.
        <div style={s.avisoSinColocar}>
          <span style={{ fontWeight: 600 }}>Sin colocar:</span>{' '}
          {mesasSinColocar.map((m) => (
            <span key={m.id} style={s.badgeSinColocar}>Mesa {m.numero}</span>
          ))}
          <span style={{ fontSize: '11px', marginLeft: '6px', color: colors.textDisabled }}>
            Haz clic en una celda para añadirlas
          </span>
        </div>
      )}

      <div style={s.contenedor}>
        {/* Fondo de cuadricula: sirve como referencia espacial para todos los elementos */}
        {Array.from({ length: GRID_ROWS }, (_, fila) =>
          Array.from({ length: GRID_COLS }, (_, col) => {
            const esAlterna = (fila + col) % 2 === 0;
            return (
              <div
                key={`${col},${fila}`}
                style={{
                  ...s.celda,
                  background: esAlterna ? colors.surface : colors.surfaceAlt,
                }}
              />
            );
          })
        )}

        {modo === 'edicion' &&
          // Las celdas vacias solo se activan en edicion para no interferir con modo vista o seleccion.
          Array.from({ length: GRID_ROWS }, (_, fila) =>
            Array.from({ length: GRID_COLS }, (_, col) => {
              if (celdaOcupada.has(`${col},${fila}`)) return null;
              return (
                <CeldaVacia
                  key={`v-${col},${fila}`}
                  posX={col}
                  posY={fila}
                  onClickCelda={onClickCeldaVacia}
                />
              );
            })
        )}

        {separadores.map((sep) => (
          // Cada separador se delega a su propio componente para aislar drag, render y borrado.
          <SeparadorMapa
            key={sep.id}
            separador={sep}
            modo={modo}
            onEliminar={onEliminarSeparador}
          />
        ))}

        {mesasColocadas.map((mesa) => {
          if (modo === 'seleccion') {
            // En seleccion importa elegir una mesa posible, no arrastrarla ni editarla.
            const info = estadoMesas?.[mesa.id] ?? { estadoFranja: 'LIBRE', seleccionable: true };
            return (
              <MesaMapaSeleccion
                key={mesa.id}
                mesa={mesa}
                seleccionable={info.seleccionable}
                estadoFranja={info.estadoFranja}
                seleccionada={mesa.id === mesaSeleccionadaId}
                onSeleccionar={onSeleccionarMesa}
              />
            );
          }
          return (
            // En vista o edicion se usa el componente normal de mesa del mapa.
            <MesaMapa
              key={mesa.id}
              mesa={mesa}
              modo={modo}
              onClick={onClickMesa}
            />
          );
        })}
      </div>
    </>
  );

  if (modo === 'edicion') {
    // Solo el modo de edicion necesita activar dnd-kit.
    return <DndContext onDragEnd={handleDragEnd}>{Grid}</DndContext>;
  }
  return <div>{Grid}</div>;
}

const s = {
  estadoVacio: {
    padding: '32px',
    textAlign: 'center',
    background: colors.surface,
    border: `1px dashed ${colors.border}`,
    borderRadius: '8px',
    marginBottom: '8px',
  },
  avisoSinColocar: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '6px',
    padding: '8px 12px',
    background: colors.surfaceAlt,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    fontSize: '13px',
    color: colors.textMuted,
    marginBottom: '8px',
  },
  badgeSinColocar: {
    background: colors.border,
    color: colors.textPrimary,
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: 600,
  },
  contenedor: {
    position: 'relative',
    width: GRID_COLS * CELL_SIZE,
    height: GRID_ROWS * CELL_SIZE,
    display: 'grid',
    gridTemplateColumns: `repeat(${GRID_COLS}, ${CELL_SIZE}px)`,
    gridTemplateRows: `repeat(${GRID_ROWS}, ${CELL_SIZE}px)`,
    border: `1px solid ${colors.border}`,
    borderRadius: '4px',
    overflow: 'hidden',
  },
  celda: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    boxSizing: 'border-box',
    border: `1px solid ${colors.border}22`,
  },
};

// Componente local solo para modo seleccion — no usa dnd-kit
function MesaMapaSeleccion({ mesa, seleccionable, estadoFranja, seleccionada, onSeleccionar }) {
  const [hovered, setHovered] = useState(false);

  // El color resume visualmente si esta seleccionada, disponible o bloqueada.
  const bg = seleccionada
    ? colors.accent
    : seleccionable
      ? hovered ? colors.success + 'cc' : colors.success + '88'
      : '#45475a';

  const border = seleccionada
    ? `2px solid ${colors.accent}`
    : seleccionable && hovered
      ? `2px solid ${colors.success}`
      : 'none';

  return (
    <div
      style={{
        // La posicion absoluta se calcula a partir de la cuadricula, igual que en el resto del mapa.
        position: 'absolute',
        width: 56,
        height: 56,
        borderRadius: '8px',
        top: mesa.posY * CELL_SIZE + 4,
        left: mesa.posX * CELL_SIZE + 4,
        background: bg,
        border,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: seleccionable ? 'pointer' : 'not-allowed',
        opacity: seleccionable ? 1 : 0.4,
        transition: 'background 0.15s, border 0.15s',
        userSelect: 'none',
        zIndex: 1,
      }}
      title={seleccionable ? `Mesa ${mesa.numero} (cap. ${mesa.capacidad})` : `Mesa ${mesa.numero} — ${estadoFranja}`}
      // Solo se puede seleccionar si el backend marco la mesa como seleccionable.
      onClick={() => seleccionable && onSeleccionar?.(mesa)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span style={{ fontWeight: 700, fontSize: '16px', color: '#fff', pointerEvents: 'none' }}>
        {mesa.numero}
      </span>
    </div>
  );
}

export default MapaCanvas;
