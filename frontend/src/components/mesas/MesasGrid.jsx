/*
 * Componente de presentacion para mostrar varias mesas en rejilla.
 * Delega el render de cada item a MesaCard.
 */
import MesaCard from './MesaCard';
import { colors } from '../../styles/theme';

function MesasGrid({ mesas, onCambiarEstado }) {
  if (mesas.length === 0) {
    return <p style={{ color: colors.textMuted, fontSize: '14px' }}>No hay mesas registradas.</p>;
  }

  return (
    <div style={s.grid}>
      {mesas.map((mesa) => (
        <MesaCard
          key={mesa.id}
          mesa={mesa}
          onCambiarEstado={onCambiarEstado}
        />
      ))}
    </div>
  );
}

const s = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '16px',
  },
};

export default MesasGrid;
