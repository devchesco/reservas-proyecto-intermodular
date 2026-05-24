/*
 * Tarjeta individual de una mesa.
 * Muestra informacion basica y permite cambiar estado desde la UI.
 */
import { colors } from '../../styles/theme';

const ESTADOS = ['LIBRE', 'OCUPADA', 'RESERVADA', 'FUERA_DE_SERVICIO'];

const BADGE_COLOR = {
  LIBRE: colors.success,
  OCUPADA: colors.error,
  RESERVADA: colors.warning,
  FUERA_DE_SERVICIO: colors.textDisabled,
};

// Props opcionales de dnd-kit (sin valor por defecto para no romper el render actual):
//   listeners, attributes, setNodeRef, style
// Cuando se implemente el mapa drag & drop, useSortable() los proveerá automáticamente.
function MesaCard({ mesa, onCambiarEstado, listeners, attributes, setNodeRef, style }) {
  return (
    <div ref={setNodeRef} style={{ ...s.card, ...style }} {...attributes}>
      <div style={s.header}>
        {/* listeners se aplican al nombre para que, si existe drag, se arrastre desde esa zona */}
        <span style={s.numero} {...listeners}>Mesa {mesa.numero}</span>
        <span style={{ ...s.badge, background: BADGE_COLOR[mesa.estado] }}>
          {mesa.estado}
        </span>
      </div>
      <p style={s.info}>Capacidad: {mesa.capacidad} personas</p>
      <p style={s.info}>Zona: {mesa.zona}</p>
      {mesa.descripcion && <p style={s.descripcion}>{mesa.descripcion}</p>}
      <div style={{ marginTop: '12px' }}>
        <label style={s.label}>Cambiar estado</label>
        <select
          value={mesa.estado}
          // El cambio de estado se delega al padre, que normalmente terminara llamando al backend.
          onChange={(e) => onCambiarEstado(mesa.id, e.target.value)}
          style={s.select}
        >
          {ESTADOS.map((est) => <option key={est}>{est}</option>)}
        </select>
      </div>
    </div>
  );
}

const s = {
  card: {
    background: colors.surfaceAlt,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '16px',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  numero: { fontWeight: 700, color: colors.textPrimary, fontSize: '15px', cursor: 'grab' },
  badge: { padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 700, color: colors.bg },
  info: { margin: '4px 0', fontSize: '13px', color: colors.textMuted },
  descripcion: { margin: '4px 0', fontSize: '12px', color: colors.textDisabled, fontStyle: 'italic' },
  label: { display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '4px' },
  select: {
    width: '100%',
    padding: '5px 8px',
    borderRadius: '6px',
    border: `1px solid ${colors.border}`,
    background: colors.surface,
    color: colors.textPrimary,
    fontSize: '13px',
    cursor: 'pointer',
  },
};

export default MesaCard;
