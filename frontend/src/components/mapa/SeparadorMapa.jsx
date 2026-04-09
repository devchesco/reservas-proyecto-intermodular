import { useState } from 'react';
import { colors } from '../../styles/theme';
import { CELL_SIZE } from './MapaCanvas';

function SeparadorMapa({ separador, onEliminar }) {
  const [hover, setHover] = useState(false);
  const { posX, posY, orientacion, longitud } = separador;

  const esHorizontal = orientacion === 'HORIZONTAL';
  const lon = longitud || 1;
  const ancho = esHorizontal ? lon * CELL_SIZE : 8;
  const alto = esHorizontal ? 8 : lon * CELL_SIZE;

  const style = {
    position: 'absolute',
    left: posX * CELL_SIZE + (esHorizontal ? 0 : (CELL_SIZE - 8) / 2),
    top: posY * CELL_SIZE + (esHorizontal ? (CELL_SIZE - 8) / 2 : 0),
    width: ancho,
    height: alto,
    background: colors.border,
    borderRadius: 4,
    zIndex: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'default',
  };

  return (
    <div
      style={style}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {hover && (
        <button
          style={s.btnEliminar}
          onClick={() => onEliminar(separador.id)}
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
