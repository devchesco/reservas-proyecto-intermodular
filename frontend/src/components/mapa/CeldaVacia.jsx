import { useState } from 'react';
import { colors } from '../../styles/theme';
import { CELL_SIZE } from './MapaCanvas';

function CeldaVacia({ posX, posY, onClickCelda }) {
  const [hover, setHover] = useState(false);

  return (
    <div
      style={{
        position: 'absolute',
        left: posX * CELL_SIZE,
        top: posY * CELL_SIZE,
        width: CELL_SIZE,
        height: CELL_SIZE,
        background: hover ? `${colors.surfaceAlt}4d` : 'transparent',
        zIndex: 1,
        cursor: 'pointer',
        boxSizing: 'border-box',
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => onClickCelda(posX, posY)}
    />
  );
}

export default CeldaVacia;
