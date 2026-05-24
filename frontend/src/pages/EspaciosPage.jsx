/*
 * Pagina React para gestionar espacios del restaurante.
 * Coordina useEspacios y el formulario de espacio para crear, editar y desactivar.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useEspacios from '../hooks/useEspacios';
import EspacioForm from '../components/espacios/EspacioForm';
import { colors } from '../styles/theme';

function EspaciosPage() {
  // Este hook concentra toda la logica de datos de la pantalla.
  const { espacios, loading, error, crearEspacio, actualizarEspacio, desactivarEspacio } = useEspacios();
  const [editando, setEditando] = useState(null); // null | espacio
  const [mostrarForm, setMostrarForm] = useState(false);
  const navigate = useNavigate();

  const handleCrear = (datos) => {
    // Si la creacion va bien, se cierra el panel del formulario.
    return crearEspacio(datos).then(() => setMostrarForm(false));
  };

  const handleActualizar = (datos) => {
    // editando guarda el espacio actual y aporta el id necesario para actualizar.
    return actualizarEspacio(editando.id, datos).then(() => setEditando(null));
  };

  const handleDesactivar = (espacio) => {
    if (!window.confirm(`¿Desactivar el espacio "${espacio.nombre}"? No se eliminará, solo quedará inactivo.`)) return;
    desactivarEspacio(espacio.id);
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.titulo}>Espacios</h1>
        <button style={s.btnPrimario} onClick={() => { setMostrarForm(!mostrarForm); setEditando(null); }}>
          {mostrarForm ? 'Cancelar' : '+ Nuevo espacio'}
        </button>
      </div>

      {mostrarForm && (
        <div style={s.formPanel}>
          <h2 style={s.subtitulo}>Nuevo espacio</h2>
          <EspacioForm onSuccess={handleCrear} />
        </div>
      )}

      {error && <p style={s.error}>{error}</p>}

      {loading ? (
        // Estado visual 1: aun se estan cargando los espacios.
        <p style={s.muted}>Cargando espacios...</p>
      ) : espacios.length === 0 ? (
        // Estado visual 2: la carga termino pero no hay datos.
        <p style={s.muted}>No hay espacios activos. Crea uno para empezar.</p>
      ) : (
        // Estado visual 3: hay datos y se muestran como tarjetas.
        <div style={s.grid}>
          {espacios.map((esp) => (
            <div key={esp.id} style={s.card}>
              {editando?.id === esp.id ? (
                <>
                  <h3 style={s.cardTitulo}>Editar espacio</h3>
                  <EspacioForm espacio={esp} onSuccess={handleActualizar} />
                  <button style={s.btnTexto} onClick={() => setEditando(null)}>Cancelar</button>
                </>
              ) : (
                <>
                  <div style={s.cardHeader}>
                    <span style={s.cardNombre}>{esp.nombre}</span>
                    {esp.capacidadTotal != null && (
                      <span style={s.badge}>{esp.capacidadTotal} personas</span>
                    )}
                  </div>
                  {esp.descripcion && <p style={s.cardDesc}>{esp.descripcion}</p>}
                  <div style={s.cardAcciones}>
                    <button style={s.btnSecundario} onClick={() => navigate('/mesas', { state: { espacioId: esp.id } })}>
                      Ver mapa
                    </button>
                    <button style={s.btnSecundario} onClick={() => { setEditando(esp); setMostrarForm(false); }}>
                      Editar
                    </button>
                    <button style={s.btnPeligro} onClick={() => handleDesactivar(esp)}>
                      Desactivar
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  page: { padding: '24px', maxWidth: '960px', margin: '0 auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' },
  titulo: { fontSize: '22px', fontWeight: 700, color: colors.textPrimary, margin: 0 },
  subtitulo: { fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '12px' },
  formPanel: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '24px',
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' },
  card: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  cardHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' },
  cardNombre: { fontSize: '16px', fontWeight: 600, color: colors.textPrimary },
  cardDesc: { fontSize: '13px', color: colors.textMuted, margin: 0 },
  cardTitulo: { fontSize: '14px', fontWeight: 600, color: colors.textMuted, margin: 0 },
  cardAcciones: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' },
  badge: {
    fontSize: '12px',
    padding: '2px 8px',
    borderRadius: '12px',
    background: colors.surfaceAlt,
    color: colors.textMuted,
  },
  btnPrimario: {
    padding: '8px 16px',
    background: colors.accent,
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    cursor: 'pointer',
  },
  btnSecundario: {
    padding: '6px 12px',
    background: colors.surfaceAlt,
    color: colors.textPrimary,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    fontSize: '13px',
    cursor: 'pointer',
  },
  btnPeligro: {
    padding: '6px 12px',
    background: 'transparent',
    color: colors.error,
    border: `1px solid ${colors.error}`,
    borderRadius: '6px',
    fontSize: '13px',
    cursor: 'pointer',
  },
  btnTexto: {
    background: 'none',
    border: 'none',
    color: colors.textMuted,
    fontSize: '13px',
    cursor: 'pointer',
    padding: 0,
  },
  error: { color: colors.error, fontSize: '14px' },
  muted: { color: colors.textMuted, fontSize: '14px' },
};

export default EspaciosPage;
