/*
 * Panel alternativo de detalle de mesa.
 * Resume informacion y permite cambiar el estado operativo desde la interfaz.
 */
import { colors } from '../../styles/theme';

const ESTADOS = ['LIBRE', 'OCUPADA', 'RESERVADA', 'FUERA_DE_SERVICIO'];

const ETIQUETA_ESTADO = {
  LIBRE: 'Libre',
  OCUPADA: 'Ocupada',
  RESERVADA: 'Reservada',
  FUERA_DE_SERVICIO: 'Fuera de servicio',
};

const COLOR_ESTADO = {
  LIBRE: colors.success,
  OCUPADA: colors.error,
  RESERVADA: colors.warning,
  FUERA_DE_SERVICIO: colors.textDisabled,
};

function PanelDetalleMesa({ mesa, onCambiarEstado, onCerrar }) {
  if (!mesa) return null;

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.titulo}>Mesa {mesa.numero}</span>
        <button style={s.btnCerrar} onClick={onCerrar} title="Cerrar">✕</button>
      </div>

      <div style={s.fila}>
        <span style={s.etiqueta}>Zona</span>
        <span style={s.valor}>{mesa.zona}</span>
      </div>

      <div style={s.fila}>
        <span style={s.etiqueta}>Capacidad</span>
        <span style={s.valor}>{mesa.capacidad} personas</span>
      </div>

      {mesa.espacio && (
        <div style={s.fila}>
          <span style={s.etiqueta}>Espacio</span>
          <span style={s.valor}>{mesa.espacio.nombre}</span>
        </div>
      )}

      <div style={s.fila}>
        <span style={s.etiqueta}>Posición</span>
        <span style={s.valor}>
          {mesa.posX != null ? `(${mesa.posX}, ${mesa.posY})` : 'Sin colocar'}
        </span>
      </div>

      <div style={s.separador} />

      <div style={s.fila}>
        <span style={s.etiqueta}>Estado</span>
        <span style={{ ...s.badge, background: COLOR_ESTADO[mesa.estado] }}>
          {ETIQUETA_ESTADO[mesa.estado] ?? mesa.estado}
        </span>
      </div>

      <div style={s.campo}>
        <label style={s.etiqueta}>Cambiar estado</label>
        <select
          style={s.select}
          value={mesa.estado}
          onChange={(e) => onCambiarEstado(mesa.id, e.target.value)}
        >
          {ESTADOS.map((est) => (
            <option key={est} value={est}>{ETIQUETA_ESTADO[est]}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

const s = {
  panel: {
    width: 280,
    flexShrink: 0,
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    alignSelf: 'flex-start',
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontSize: '18px', fontWeight: 700, color: colors.textPrimary },
  btnCerrar: {
    background: 'none',
    border: 'none',
    color: colors.textMuted,
    fontSize: '16px',
    cursor: 'pointer',
    padding: '2px 6px',
  },
  fila: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  campo: { display: 'flex', flexDirection: 'column', gap: '6px' },
  etiqueta: { fontSize: '12px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' },
  valor: { fontSize: '14px', color: colors.textPrimary },
  badge: {
    fontSize: '12px',
    padding: '3px 10px',
    borderRadius: '12px',
    color: '#fff',
    fontWeight: 600,
  },
  separador: { height: 1, background: colors.border },
  select: {
    padding: '7px 10px',
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    color: colors.textPrimary,
    fontSize: '13px',
  },
};

export default PanelDetalleMesa;
