import { DndContext } from '@dnd-kit/core';
import MesaMapa from './MesaMapa';
import SeparadorMapa from './SeparadorMapa';
import CeldaVacia from './CeldaVacia';
import { colors } from '../../styles/theme';

export const CELL_SIZE = 64;
export const GRID_COLS = 12;
export const GRID_ROWS = 8;

function clamp(val, min, max) {
  return Math.min(Math.max(Math.round(val), min), max);
}

function MapaCanvas({ mesas, separadores, onMoverMesa, onClickMesa, onClickCeldaVacia, onEliminarSeparador }) {
  const mesasColocadas = mesas.filter((m) => m.posX != null && m.posY != null);

  const celdaOcupada = new Set(
    mesasColocadas.map((m) => `${m.posX},${m.posY}`)
  );

  const handleDragEnd = ({ active, delta }) => {
    const mesa = mesasColocadas.find((m) => m.id === active.id);
    if (!mesa) return;
    const nuevaPosX = clamp((mesa.posX * CELL_SIZE + delta.x) / CELL_SIZE, 0, GRID_COLS - 1);
    const nuevaPosY = clamp((mesa.posY * CELL_SIZE + delta.y) / CELL_SIZE, 0, GRID_ROWS - 1);
    if (nuevaPosX !== mesa.posX || nuevaPosY !== mesa.posY) {
      onMoverMesa(mesa.id, nuevaPosX, nuevaPosY);
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div style={s.contenedor}>
        {/* Celdas de fondo */}
        {Array.from({ length: GRID_ROWS }, (_, fila) =>
          Array.from({ length: GRID_COLS }, (_, col) => {
            const esAlterna = (fila + col) % 2 === 0;
            const key = `${col},${fila}`;
            return (
              <div
                key={key}
                style={{
                  ...s.celda,
                  background: esAlterna ? colors.surface : colors.surfaceAlt,
                }}
              />
            );
          })
        )}

        {/* Celdas vacías interactivas */}
        {Array.from({ length: GRID_ROWS }, (_, fila) =>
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

        {/* Separadores */}
        {separadores.map((sep) => (
          <SeparadorMapa
            key={sep.id}
            separador={sep}
            onEliminar={onEliminarSeparador}
          />
        ))}

        {/* Mesas colocadas */}
        {mesasColocadas.map((mesa) => (
          <MesaMapa key={mesa.id} mesa={mesa} onClick={onClickMesa} />
        ))}
      </div>
    </DndContext>
  );
}

const s = {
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

export default MapaCanvas;
