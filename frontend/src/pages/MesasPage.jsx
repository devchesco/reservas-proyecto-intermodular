import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useEspacios from '../hooks/useEspacios';
import useMesas from '../hooks/useMesas';
import useSeparadores from '../hooks/useSeparadores';
import MesaForm from '../components/mesas/MesaForm';
import MesasGrid from '../components/mesas/MesasGrid';
import SelectorVista from '../components/mapa/SelectorVista';
import MapaCanvas, { CELL_SIZE, GRID_COLS } from '../components/mapa/MapaCanvas';
import PanelDetalleMesa from '../components/mapa/PanelDetalleMesa';
import { colors } from '../styles/theme';

const ORIENTACIONES = ['HORIZONTAL', 'VERTICAL'];

function MesasPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const { espacios, loading: loadingEspacios } = useEspacios();
  const [espacioActivo, setEspacioActivo] = useState(null);
  const [vista, setVista] = useState('Lista');
  const [mesaSeleccionada, setMesaSeleccionada] = useState(null);
  const [celdaMenu, setCeldaMenu] = useState(null); // { posX, posY } | null
  const [modoMenu, setModoMenu] = useState(null);   // 'mesa' | 'separador' | null
  const [sepOrientacion, setSepOrientacion] = useState('HORIZONTAL');
  const [sepLongitud, setSepLongitud] = useState(1);

  const { mesas, loading: loadingMesas, error: errorMesas, crearMesa, cambiarEstadoMesa, actualizarPosicionMesa } =
    useMesas(espacioActivo?.id);
  const { separadores, crearSeparador, eliminarSeparador } =
    useSeparadores(espacioActivo?.id);

  // Inicializar espacio activo cuando cargan los espacios
  useEffect(() => {
    if (!espacios.length) return;
    const idEstado = location.state?.espacioId;
    if (idEstado) {
      const encontrado = espacios.find((e) => e.id === idEstado);
      if (encontrado) { setEspacioActivo(encontrado); return; }
    }
    setEspacioActivo((prev) => prev ?? espacios[0]);
  }, [espacios]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cambiar a vista Mapa si se navega desde EspaciosPage
  useEffect(() => {
    if (location.state?.espacioId) setVista('Mapa');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Cerrar menú contextual al cambiar de vista
  useEffect(() => {
    cerrarMenu();
  }, [vista]); // eslint-disable-line react-hooks/exhaustive-deps

  const cambiarEspacio = (esp) => {
    setEspacioActivo(esp);
    setMesaSeleccionada(null);
    cerrarMenu();
  };

  const cerrarMenu = () => {
    setCeldaMenu(null);
    setModoMenu(null);
    setSepOrientacion('HORIZONTAL');
    setSepLongitud(1);
  };

  const crearMesaEnEspacio = (datos) =>
    crearMesa({ ...datos, espacio: { id: espacioActivo.id } });

  const crearMesaEnCelda = (datos) =>
    crearMesa({
      ...datos,
      espacio: { id: espacioActivo.id },
      posX: celdaMenu.posX,
      posY: celdaMenu.posY,
    }).then(cerrarMenu);

  const handleClickCeldaVacia = (posX, posY) => {
    setCeldaMenu({ posX, posY });
    setModoMenu(null);
  };

  const handleCrearSeparador = (e) => {
    e.preventDefault();
    crearSeparador({
      posX: celdaMenu.posX,
      posY: celdaMenu.posY,
      orientacion: sepOrientacion,
      longitud: Number(sepLongitud),
      espacio: { id: espacioActivo.id },
    }).then(cerrarMenu);
  };

  // Sin espacios creados
  if (!loadingEspacios && espacios.length === 0) {
    return (
      <div style={{ ...s.page, alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <p style={s.muted}>No hay espacios creados. Crea uno para empezar.</p>
        <button style={s.btnPrimario} onClick={() => navigate('/espacios')}>
          Ir a Espacios
        </button>
      </div>
    );
  }

  // ── Vistas ──────────────────────────────────────────────────────────────────

  const vistaLista = (
    <>
      <MesaForm crearMesa={espacioActivo ? crearMesaEnEspacio : crearMesa} />
      <section style={s.card}>
        <h2 style={s.cardTitulo}>Mesas registradas</h2>
        {loadingMesas && <p style={s.muted}>Cargando...</p>}
        {errorMesas && <p style={s.errorTxt}>Error: {errorMesas}</p>}
        {!loadingMesas && !errorMesas && (
          <MesasGrid mesas={mesas} onCambiarEstado={cambiarEstadoMesa} />
        )}
      </section>
    </>
  );

  const menuContextual = celdaMenu && (
    <div style={{
      ...s.menuContextual,
      left: Math.min(celdaMenu.posX * CELL_SIZE + 72, GRID_COLS * CELL_SIZE - 220),
      top: celdaMenu.posY * CELL_SIZE,
    }}>
      <div style={s.menuHeader}>
        <span style={s.menuTitulo}>Celda ({celdaMenu.posX}, {celdaMenu.posY})</span>
        <button style={s.btnCerrarMenu} onClick={cerrarMenu}>✕</button>
      </div>

      {!modoMenu && (
        <div style={s.menuOpciones}>
          <button style={s.menuBtn} onClick={() => setModoMenu('mesa')}>+ Añadir mesa aquí</button>
          <button style={s.menuBtn} onClick={() => setModoMenu('separador')}>+ Añadir separador</button>
        </div>
      )}

      {modoMenu === 'mesa' && (
        <MesaForm crearMesa={crearMesaEnCelda} onSuccess={cerrarMenu} />
      )}

      {modoMenu === 'separador' && (
        <form onSubmit={handleCrearSeparador} style={s.sepForm}>
          <label style={s.sepLabel}>Orientación</label>
          <select style={s.sepInput} value={sepOrientacion} onChange={(e) => setSepOrientacion(e.target.value)}>
            {ORIENTACIONES.map((o) => <option key={o}>{o}</option>)}
          </select>
          <label style={s.sepLabel}>Longitud (celdas)</label>
          <input
            style={s.sepInput}
            type="number"
            min="1"
            max="12"
            value={sepLongitud}
            onChange={(e) => setSepLongitud(e.target.value)}
          />
          <button type="submit" style={s.btnPrimario}>Añadir separador</button>
        </form>
      )}
    </div>
  );

  const vistaMapa = (
    <div style={s.mapaContenedor}>
      <div style={{ position: 'relative' }}>
        <MapaCanvas
          mesas={mesas}
          separadores={separadores}
          onMoverMesa={actualizarPosicionMesa}
          onClickMesa={setMesaSeleccionada}
          onClickCeldaVacia={handleClickCeldaVacia}
          onEliminarSeparador={eliminarSeparador}
        />
        {menuContextual}
      </div>
      <PanelDetalleMesa
        mesa={mesaSeleccionada}
        onCambiarEstado={cambiarEstadoMesa}
        onCerrar={() => setMesaSeleccionada(null)}
      />
    </div>
  );

  return (
    <div style={s.page}>
      {/* Tabs de espacio */}
      <div style={s.tabs}>
        {espacios.map((esp) => (
          <button
            key={esp.id}
            style={{ ...s.tab, ...(espacioActivo?.id === esp.id ? s.tabActivo : {}) }}
            onClick={() => cambiarEspacio(esp)}
          >
            {esp.nombre}
          </button>
        ))}
        <button style={s.tabNuevo} onClick={() => navigate('/espacios')}>+ Nuevo</button>
      </div>

      {/* Selector de vista */}
      <SelectorVista vista={vista} onChange={setVista} />

      {/* Contenido según vista */}
      {vista === 'Lista' && vistaLista}
      {vista === 'Mapa' && vistaMapa}
      {vista === 'Mixta' && (
        <div style={s.mixta}>
          <div style={s.mixtaLista}>{vistaLista}</div>
          <div>{vistaMapa}</div>
        </div>
      )}
    </div>
  );
}

const s = {
  page: { padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' },
  tabs: { display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' },
  tab: {
    padding: '6px 16px',
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    color: colors.textMuted,
    fontSize: '13px',
    cursor: 'pointer',
  },
  tabActivo: { background: colors.surfaceAlt, color: colors.accent, borderColor: colors.accent },
  tabNuevo: {
    padding: '6px 12px',
    background: 'transparent',
    border: `1px dashed ${colors.border}`,
    borderRadius: '6px',
    color: colors.textMuted,
    fontSize: '13px',
    cursor: 'pointer',
  },
  card: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '10px',
    padding: '24px',
  },
  cardTitulo: { marginTop: 0, marginBottom: '16px', color: colors.accent, fontSize: '16px', fontWeight: 600 },
  mapaContenedor: { display: 'flex', gap: '16px', alignItems: 'flex-start' },
  menuContextual: {
    position: 'absolute',
    zIndex: 20,
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '12px',
    minWidth: 200,
    boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
  },
  menuHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  menuTitulo: { fontSize: '12px', color: colors.textMuted },
  menuOpciones: { display: 'flex', flexDirection: 'column', gap: '6px' },
  menuBtn: {
    padding: '7px 12px',
    background: colors.surfaceAlt,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    color: colors.textPrimary,
    fontSize: '13px',
    cursor: 'pointer',
    textAlign: 'left',
  },
  btnCerrarMenu: { background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer', fontSize: '14px', padding: '0 4px' },
  sepForm: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' },
  sepLabel: { fontSize: '12px', color: colors.textMuted },
  sepInput: {
    padding: '6px 8px',
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    color: colors.textPrimary,
    fontSize: '13px',
  },
  btnPrimario: {
    padding: '7px 14px',
    background: colors.accent,
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    cursor: 'pointer',
    alignSelf: 'flex-start',
  },
  mixta: { display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' },
  mixtaLista: { flex: '0 0 340px', display: 'flex', flexDirection: 'column', gap: '16px' },
  muted: { color: colors.textMuted, fontSize: '14px' },
  errorTxt: { color: colors.error, fontSize: '14px' },
};

export default MesasPage;
