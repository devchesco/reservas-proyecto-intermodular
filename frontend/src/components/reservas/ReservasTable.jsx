/*
 * Tabla y version movil de reservas.
 * Presenta el listado y ofrece acciones de ciclo de vida sobre cada reserva.
 */
import { useState } from 'react';
import { colors } from '../../styles/theme';

const BADGE = {
  PENDIENTE:      { bg: colors.warning,     label: 'Pendiente' },
  CONFIRMADA:     { bg: colors.success,     label: 'Confirmada' },
  CANCELADA:      { bg: colors.error,       label: 'Cancelada' },
  NO_PRESENTADO:  { bg: colors.textDisabled, label: 'No presentado' },
};

const ORDEN_ESTADO = { PENDIENTE: 0, CONFIRMADA: 1, NO_PRESENTADO: 2, CANCELADA: 3 };

function ReservasTable({ reservas, onConfirmar, onCancelar, onNoShow, onEliminar }) {
  const [ordenFecha, setOrdenFecha] = useState('asc');
  const [confirmando, setConfirmando] = useState(null); // { id, accion }

  if (reservas.length === 0) {
    return <p style={{ color: colors.textMuted, fontSize: '14px' }}>No hay reservas registradas.</p>;
  }

  const ordenadas = [...reservas].sort((a, b) => {
    const cmpFecha = a.fecha.localeCompare(b.fecha) * (ordenFecha === 'asc' ? 1 : -1);
    if (cmpFecha !== 0) return cmpFecha;
    return ORDEN_ESTADO[a.estado] - ORDEN_ESTADO[b.estado];
  });

  const ejecutar = () => {
    if (!confirmando) return;
    const { id, accion } = confirmando;
    if (accion === 'confirmar') onConfirmar(id);
    else if (accion === 'cancelar') onCancelar(id);
    else if (accion === 'noshow') onNoShow(id);
    else if (accion === 'eliminar') onEliminar(id);
    setConfirmando(null);
  };

  return (
    <>
      {/* Diálogo de confirmación */}
      {confirmando && (
        <div style={s.overlay}>
          <div style={s.dialogo}>
            <p style={s.dialogoTxt}>{mensajeConfirmacion(confirmando.accion)}</p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button style={s.btnSecundario} onClick={() => setConfirmando(null)}>Cancelar</button>
              <button style={s.btnPrimario} onClick={ejecutar}>Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {/* Tabla — visible en ≥ 640px */}
      <div style={{ overflowX: 'auto' }} className="tabla-reservas">
        <table style={s.tabla}>
          <thead>
            <tr>
              <th style={s.th}>ID</th>
              <th style={s.th}>Cliente</th>
              <th style={s.th}>Email</th>
              <th
                style={{ ...s.th, cursor: 'pointer', userSelect: 'none' }}
                onClick={() => setOrdenFecha(f => f === 'asc' ? 'desc' : 'asc')}
              >
                Fecha {ordenFecha === 'asc' ? '↑' : '↓'}
              </th>
              <th style={s.th}>Hora</th>
              <th style={s.th}>Pax</th>
              <th style={s.th}>Estado</th>
              <th style={s.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {ordenadas.map((r) => (
              <tr key={r.id}>
                <td style={s.td}>{r.id}</td>
                <td style={s.td}>{r.nombreCliente}</td>
                <td style={{ ...s.td, fontSize: '12px', color: colors.textMuted }}>{r.emailCliente}</td>
                <td style={s.td}>{r.fecha}</td>
                <td style={s.td}>{r.hora?.slice(0, 5)}</td>
                <td style={s.td}>{r.numPersonas}</td>
                <td style={s.td}>
                  <span style={{ ...s.badge, background: (BADGE[r.estado] ?? BADGE.CANCELADA).bg }}>
                    {(BADGE[r.estado] ?? { label: r.estado }).label}
                  </span>
                </td>
                <td style={s.td}>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {r.estado === 'PENDIENTE' && (
                      <button style={s.btnVerde} onClick={() => setConfirmando({ id: r.id, accion: 'confirmar' })}>
                        Confirmar
                      </button>
                    )}
                    {(r.estado === 'PENDIENTE' || r.estado === 'CONFIRMADA') && (
                      <>
                        <button style={s.btnNaranja} onClick={() => setConfirmando({ id: r.id, accion: 'cancelar' })}>
                          Cancelar
                        </button>
                        <button style={s.btnGris} onClick={() => setConfirmando({ id: r.id, accion: 'noshow' })}>
                          No show
                        </button>
                      </>
                    )}
                    <button style={s.btnRojo} onClick={() => setConfirmando({ id: r.id, accion: 'eliminar' })}>
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards — visible en < 640px */}
      <div className="cards-reservas">
        {ordenadas.map((r) => (
          <div key={r.id} style={s.card}>
            <div style={s.cardHeader}>
              <span style={s.cardNombre}>{r.nombreCliente}</span>
              <span style={{ ...s.badge, background: (BADGE[r.estado] ?? BADGE.CANCELADA).bg }}>
                {(BADGE[r.estado] ?? { label: r.estado }).label}
              </span>
            </div>
            <div style={s.cardDetalle}>
              <span>{r.fecha} · {r.hora?.slice(0, 5)} · {r.numPersonas} pax</span>
              <span style={{ fontSize: '12px', color: colors.textMuted }}>{r.emailCliente}</span>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
              {r.estado === 'PENDIENTE' && (
                <button style={s.btnVerde} onClick={() => setConfirmando({ id: r.id, accion: 'confirmar' })}>
                  Confirmar
                </button>
              )}
              {(r.estado === 'PENDIENTE' || r.estado === 'CONFIRMADA') && (
                <>
                  <button style={s.btnNaranja} onClick={() => setConfirmando({ id: r.id, accion: 'cancelar' })}>
                    Cancelar
                  </button>
                  <button style={s.btnGris} onClick={() => setConfirmando({ id: r.id, accion: 'noshow' })}>
                    No show
                  </button>
                </>
              )}
              <button style={s.btnRojo} onClick={() => setConfirmando({ id: r.id, accion: 'eliminar' })}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function mensajeConfirmacion(accion) {
  const msgs = {
    confirmar: '¿Confirmar esta reserva? Se notificará al cliente por email.',
    cancelar:  '¿Cancelar esta reserva? Se notificará al cliente por email.',
    noshow:    '¿Marcar como no presentado? Esta acción no se puede deshacer.',
    eliminar:  '¿Eliminar permanentemente esta reserva?',
  };
  return msgs[accion] ?? '¿Realizar esta acción?';
}

const s = {
  tabla:       { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  th:          { textAlign: 'left', padding: '8px 12px', borderBottom: `1px solid ${colors.border}`, color: colors.textMuted, fontWeight: 500 },
  td:          { padding: '8px 12px', borderBottom: `1px solid ${colors.surfaceAlt}`, color: colors.textPrimary, verticalAlign: 'middle' },
  badge:       { padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, color: colors.bg, whiteSpace: 'nowrap' },
  btnVerde:    { padding: '3px 8px', borderRadius: '5px', border: 'none', background: colors.success,      color: colors.bg, cursor: 'pointer', fontSize: '12px', fontWeight: 600 },
  btnNaranja:  { padding: '3px 8px', borderRadius: '5px', border: 'none', background: colors.warning,      color: colors.bg, cursor: 'pointer', fontSize: '12px', fontWeight: 600 },
  btnGris:     { padding: '3px 8px', borderRadius: '5px', border: 'none', background: colors.textDisabled, color: colors.bg, cursor: 'pointer', fontSize: '12px', fontWeight: 600 },
  btnRojo:     { padding: '3px 8px', borderRadius: '5px', border: 'none', background: colors.error,        color: colors.bg, cursor: 'pointer', fontSize: '12px' },
  overlay:     { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  dialogo:     { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '10px', padding: '24px', maxWidth: '360px', width: '90%' },
  dialogoTxt:  { color: colors.textPrimary, marginTop: 0, marginBottom: '16px', fontSize: '15px' },
  btnPrimario: { padding: '7px 16px', background: colors.accent, color: colors.bg, border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 },
  btnSecundario:{ padding: '7px 16px', background: colors.surfaceAlt, color: colors.textPrimary, border: `1px solid ${colors.border}`, borderRadius: '6px', cursor: 'pointer' },
  card:        { background: colors.surfaceAlt, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '14px', marginBottom: '10px' },
  cardHeader:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  cardNombre:  { fontWeight: 600, color: colors.textPrimary, fontSize: '15px' },
  cardDetalle: { display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '13px', color: colors.textPrimary },
};

export default ReservasTable;
