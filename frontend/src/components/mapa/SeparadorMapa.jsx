/*
 * Representacion visual de un separador en el mapa.
 * Tambien usa dnd-kit para moverse en modo edicion.
 */
import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { colors } from '../../styles/theme';
import { CELL_SIZE } from './MapaCanvas';

function SeparadorMapa({ separador, modo = 'edicion', onEliminar }) {
  const [hover, setHover] = useState(false);
  const { posX, posY, orientacion, longitud } = separador;
  // En modo vista el separador es decorativo; en edicion se puede mover.
  const esVista = modo === 'vista';

  // Prefijo "sep-" para no colisionar con IDs numéricos de mesas
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `sep-${separador.id}`,
    disabled: esVista,
  });

  const esHorizontal = orientacion === 'HORIZONTAL';
  const lon = longitud || 1;
  // El ancho y alto dependen de orientacion y longitud.
  const ancho = esHorizontal ? lon * CELL_SIZE : 8;
  const alto  = esHorizontal ? 8 : lon * CELL_SIZE;

  const style = {
    position: 'absolute',
    // La posicion absoluta usa la misma cuadricula base que las mesas.
    left: posX * CELL_SIZE + (esHorizontal ? 0 : (CELL_SIZE - 8) / 2),
    top:  posY * CELL_SIZE + (esHorizontal ? (CELL_SIZE - 8) / 2 : 0),
    width: ancho,
    height: alto,
    background: isDragging ? colors.accent : colors.border,
    borderRadius: 4,
    zIndex: isDragging ? 10 : 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: esVista ? 'default' : (isDragging ? 'grabbing' : 'grab'),
    opacity: isDragging ? 0.7 : 1,
    transform: CSS.Translate.toString(transform),
    transition: isDragging ? 'none' : 'background 0.15s',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      {...(esVista ? {} : { ...listeners, ...attributes })}
    >
      {hover && !isDragging && !esVista && (
        <button
          style={s.btnEliminar}
          // stopPropagation evita que el clic del borrado afecte a otras capas del mapa.
          onClick={(e) => { e.stopPropagation(); onEliminar(separador.id); }}
          title="Eliminar separador"
        >
          ×
        </button>
      )}
    </div>
  );
}

const s = {
  btnEliminar: {
    background: colors.error,
    color: '#fff',
    border: 'none',
    borderRadius: '50%',
    width: 18,
    height: 18,
    fontSize: '14px',
    lineHeight: '18px',
    padding: 0,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export default SeparadorMapa;
