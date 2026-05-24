/*
 * Capa clicable para una celda libre del mapa.
 * Solo existe para facilitar altas de mesas o separadores en posiciones vacias.
 */
import { useState } from 'react';
import { colors } from '../../styles/theme';
import { CELL_SIZE } from './MapaCanvas';

function CeldaVacia({ posX, posY, onClickCelda }) {
  const [hover, setHover] = useState(false);

  return (
    <div
      style={{
        position: 'absolute',
        // La celda se coloca exactamente sobre su coordenada de cuadricula.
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
      // Al hacer clic se delega al padre para abrir el menu contextual en esa celda.
      onClick={() => onClickCelda(posX, posY)}
    />
  );
}

export default CeldaVacia;
