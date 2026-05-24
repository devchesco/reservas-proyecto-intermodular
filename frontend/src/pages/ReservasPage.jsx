/*
 * Pagina React para gestionar reservas internas.
 * Combina el formulario de alta y la tabla de reservas existentes.
 */
import { useLocation } from 'react-router-dom';
import useReservas from '../hooks/useReservas';
import ReservaForm from '../components/reservas/ReservaForm';
import ReservasTable from '../components/reservas/ReservasTable';
import { colors } from '../styles/theme';

function ReservasPage() {
  const location = useLocation();
  // Estos valores permiten llegar desde el mapa con una mesa y franja ya elegidas.
  const mesaPreseleccionada = location.state?.mesaPreseleccionada ?? null;
  const fechaPreseleccionada = location.state?.fechaPreseleccionada ?? '';
  const horaPreseleccionada  = location.state?.horaPreseleccionada ?? '';

  const {
    reservas, loading, error,
    filtroFecha, setFiltroFecha,
    crearReserva, confirmarReserva, cancelarReserva,
    marcarNoShow, eliminarReserva,
  } = useReservas();

  return (
    <div style={s.page}>
      {/* El formulario puede arrancar preconfigurado si la navegacion vino desde MesasPage */}
      <ReservaForm
        crearReserva={crearReserva}
        mesaInicial={mesaPreseleccionada}
        fechaInicial={fechaPreseleccionada}
        horaInicial={horaPreseleccionada}
      />
      <section style={s.card}>
        <div style={s.cardCabecera}>
          <h2 style={s.titulo}>Reservas registradas</h2>
          <div style={s.filtro}>
            <label style={{ fontSize: '12px', color: colors.textMuted }}>Filtrar por fecha</label>
            <input
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              style={s.inputFecha}
            />
            {filtroFecha && (
              <button style={s.btnLimpiar} onClick={() => setFiltroFecha('')}>✕ Limpiar</button>
            )}
          </div>
        </div>
        {loading && <p style={{ color: colors.textMuted }}>Cargando...</p>}
        {error && <p style={{ color: colors.error }}>Error: {error}</p>}
        {!loading && (
          // La tabla recibe callbacks ya preparados por el hook de reservas.
          <ReservasTable
            reservas={reservas}
            onConfirmar={confirmarReserva}
            onCancelar={cancelarReserva}
            onNoShow={marcarNoShow}
            onEliminar={eliminarReserva}
          />
        )}
      </section>
    </div>
  );
}

const s = {
  page:        { padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' },
  card:        { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '10px', padding: '24px' },
  cardCabecera:{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' },
  titulo:      { margin: 0, color: colors.accent, fontSize: '16px', fontWeight: 600 },
  filtro:      { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  inputFecha:  { padding: '5px 8px', borderRadius: '6px', border: `1px solid ${colors.border}`, background: colors.surfaceAlt, color: colors.textPrimary, fontSize: '13px' },
  btnLimpiar:  { padding: '4px 10px', background: 'transparent', border: `1px solid ${colors.border}`, borderRadius: '6px', color: colors.textMuted, fontSize: '12px', cursor: 'pointer' },
};

export default ReservasPage;
