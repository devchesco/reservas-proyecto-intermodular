import { colors } from '../../styles/theme';

const BADGE_COLOR = {
  PENDIENTE: colors.warning,
  CONFIRMADA: colors.success,
  CANCELADA: colors.error,
};

function ReservasTable({ reservas, onConfirmar, onCancelar }) {
  if (reservas.length === 0) {
    return <p style={{ color: colors.textMuted, fontSize: '14px' }}>No hay reservas registradas.</p>;
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={s.tabla}>
        <thead>
          <tr>
            {['ID', 'Cliente', 'Email', 'Fecha', 'Hora', 'Personas', 'Estado', 'Acciones'].map((h) => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {reservas.map((r) => (
            <tr key={r.id}>
              <td style={s.td}>{r.id}</td>
              <td style={s.td}>{r.nombreCliente}</td>
              <td style={s.td}>{r.emailCliente}</td>
              <td style={s.td}>{r.fecha}</td>
              <td style={s.td}>{r.hora}</td>
              <td style={s.td}>{r.numPersonas}</td>
              <td style={s.td}>
                <span style={{ ...s.badge, background: BADGE_COLOR[r.estado] }}>
                  {r.estado}
                </span>
              </td>
              <td style={s.td}>
                {r.estado === 'PENDIENTE' && (
                  <>
                    <button onClick={() => onConfirmar(r.id)} style={s.btnVerde}>Confirmar</button>
                    <button onClick={() => onCancelar(r.id)} style={s.btnRojo}>Cancelar</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const s = {
  tabla: { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  th: { textAlign: 'left', padding: '8px 12px', borderBottom: `1px solid ${colors.border}`, color: colors.textMuted, fontWeight: 500 },
  td: { padding: '8px 12px', borderBottom: `1px solid ${colors.surfaceAlt}`, color: colors.textPrimary },
  badge: { padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, color: colors.bg },
  btnVerde: { marginRight: '6px', padding: '4px 10px', borderRadius: '5px', border: 'none', background: colors.success, color: colors.bg, cursor: 'pointer', fontSize: '12px', fontWeight: 600 },
  btnRojo: { padding: '4px 10px', borderRadius: '5px', border: 'none', background: colors.error, color: colors.bg, cursor: 'pointer', fontSize: '12px', fontWeight: 600 },
};

export default ReservasTable;
