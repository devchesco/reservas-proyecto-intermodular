/*
 * Selector simple entre vistas Lista, Mapa y Mixta.
 * No tiene logica de negocio; solo emite el cambio al componente padre.
 */
import { colors } from '../../styles/theme';

const VISTAS = ['Lista', 'Mapa', 'Mixta'];

function SelectorVista({ vista, onChange }) {
  return (
    <div style={s.contenedor}>
      {VISTAS.map((v) => (
        <button
          key={v}
          style={{ ...s.btn, ...(vista === v ? s.activo : {}) }}
          onClick={() => onChange(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

const s = {
  contenedor: {
    display: 'flex',
    gap: '4px',
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '4px',
  },
  btn: {
    padding: '6px 16px',
    background: 'transparent',
    color: colors.textMuted,
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    cursor: 'pointer',
  },
  activo: {
    background: colors.surfaceAlt,
    color: colors.accent,
  },
};

export default SelectorVista;
