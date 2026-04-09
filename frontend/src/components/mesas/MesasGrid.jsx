import MesaCard from './MesaCard';

// Cuando se implemente el mapa drag & drop:
// 1. npm install @dnd-kit/core @dnd-kit/sortable
// 2. Envolver en <DndContext onDragEnd={handleDragEnd}>
//                  <SortableContext items={mesas.map(m => m.id)}>
// 3. Convertir MesaCard en un item sortable con useSortable()
//    y pasar listeners, attributes, setNodeRef, style como props
function MesasGrid({ mesas, onCambiarEstado }) {
  if (mesas.length === 0) {
    return <p style={{ color: '#a6adc8', fontSize: '14px' }}>No hay mesas registradas.</p>;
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
