import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { colors } from '../../styles/theme';

const CELL_SIZE = 64;
const MESA_SIZE = 56;
const MARGIN = (CELL_SIZE - MESA_SIZE) / 2;

const COLOR_ESTADO = {
  LIBRE: colors.success,
  OCUPADA: colors.error,
  RESERVADA: colors.warning,
  FUERA_DE_SERVICIO: colors.textDisabled,
};

function MesaMapa({ mesa, onClick }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: mesa.id,
  });

  const handleClick = () => {
    if (!isDragging) onClick(mesa);
  };

  const style = {
    ...s.mesa,
    background: COLOR_ESTADO[mesa.estado] ?? colors.surfaceAlt,
    top: mesa.posY * CELL_SIZE + MARGIN,
    left: mesa.posX * CELL_SIZE + MARGIN,
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.6 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      title={`Mesa ${mesa.numero} — ${mesa.zona} — ${mesa.estado}`}
      onClick={handleClick}
      {...listeners}
      {...attributes}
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
  },
  numero: {
    fontWeight: 700,
    fontSize: '16px',
    color: '#fff',
    pointerEvents: 'none',
  },
};

export default MesaMapa;
