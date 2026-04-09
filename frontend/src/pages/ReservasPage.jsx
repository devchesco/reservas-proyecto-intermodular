import useReservas from '../hooks/useReservas';
import ReservaForm from '../components/reservas/ReservaForm';
import ReservasTable from '../components/reservas/ReservasTable';
import { colors } from '../styles/theme';

function ReservasPage() {
  const { reservas, loading, error, crearReserva, confirmarReserva, cancelarReserva } = useReservas();

  return (
    <div style={s.page}>
      <ReservaForm crearReserva={crearReserva} />
      <section style={s.card}>
        <h2 style={s.titulo}>Reservas registradas</h2>
        {loading && <p style={{ color: colors.textMuted }}>Cargando...</p>}
        {error && <p style={{ color: colors.error }}>Error: {error}</p>}
        {!loading && !error && (
          <ReservasTable
            reservas={reservas}
            onConfirmar={confirmarReserva}
            onCancelar={cancelarReserva}
          />
        )}
      </section>
    </div>
  );
}

const s = {
  page: { padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' },
  card: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '10px', padding: '24px' },
  titulo: { marginTop: 0, marginBottom: '16px', color: colors.accent, fontSize: '16px', fontWeight: 600 },
};

export default ReservasPage;
