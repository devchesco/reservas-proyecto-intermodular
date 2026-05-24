/*
 * Representacion visual de una mesa dentro del mapa.
 * En modo edicion usa dnd-kit para poder arrastrarse; en modo vista responde a clics.
 */
import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { colors } from '../../styles/theme';

const CELL_SIZE = 64;
const MESA_SIZE = 56;
const MARGIN = (CELL_SIZE - MESA_SIZE) / 2;

const COLOR_ESTADO = {
  LIBRE:            '#585b70',
  OCUPADA:          colors.success,
  RESERVADA:        colors.warning,
  FUERA_DE_SERVICIO: colors.textDisabled,
};

function MesaMapa({ mesa, modo = 'edicion', onClick }) {
  const [hovered, setHovered] = useState(false);
  // En vista la mesa actua como elemento seleccionable; en edicion actua como draggable.
  const esVista = modo === 'vista';

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: mesa.id,
    disabled: esVista,
  });

  const handleClick = () => {
    // Se evita disparar un click accidental al terminar un arrastre.
    if (!isDragging) onClick?.(mesa);
  };

  // El color visual de la mesa resume su estado operativo.
  const bg = COLOR_ESTADO[mesa.estado] ?? colors.surfaceAlt;
  const border = hovered && esVista ? `2px solid ${colors.accent}` : 'none';

  const style = {
    ...s.mesa,
    background: bg,
    // top y left colocan la mesa en su celda dentro del lienzo.
    top: mesa.posY * CELL_SIZE + MARGIN,
    left: mesa.posX * CELL_SIZE + MARGIN,
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.6 : 1,
    cursor: esVista ? 'pointer' : (isDragging ? 'grabbing' : 'grab'),
    zIndex: isDragging ? 10 : 1,
    border,
    boxSizing: 'border-box',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      title={`Mesa ${mesa.numero} — ${mesa.zona} — ${mesa.estado}`}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...(esVista ? {} : { ...listeners, ...attributes })}
      // En modo vista no se inyectan atributos de drag para que el gesto sea solo clic.
    >
      <span style={s.numero}>{mesa.numero}</span>
    </div>
  );
}

const s = {
  mesa: {
    position: 'absolute',
    width: MESA_SIZE,
    height: MESA_SIZE,
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
    boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
    transition: 'border 0.1s',
  },
  numero: {
    fontWeight: 700,
    fontSize: '16px',
    color: '#fff',
    pointerEvents: 'none',
  },
};

export default MesaMapa;
