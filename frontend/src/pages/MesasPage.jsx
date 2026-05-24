/*
 * Pagina React de gestion de mesas y mapa.
 * Es una de las pantallas mas completas porque une CRUD, mapa visual y reservas activas.
 */
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useEspacios from '../hooks/useEspacios';
import useMesas from '../hooks/useMesas';
import useSeparadores from '../hooks/useSeparadores';
import MesaForm from '../components/mesas/MesaForm';
import MesasGrid from '../components/mesas/MesasGrid';
import SelectorVista from '../components/mapa/SelectorVista';
import MapaCanvas, { CELL_SIZE, GRID_COLS } from '../components/mapa/MapaCanvas';
import MesaInfoPanel from '../components/mapa/MesaInfoPanel';
import { colors } from '../styles/theme';
import api from '../services/api';

const ORIENTACIONES = ['HORIZONTAL', 'VERTICAL'];

function MesasPage() {
  // React Router aporta informacion sobre desde donde se llega a la pantalla y permite navegar a otras.
  const location = useLocation();
  const navigate = useNavigate();

  // useEspacios carga los espacios del restaurante y permite construir las pestañas superiores.
  const { espacios, loading: loadingEspacios } = useEspacios();
  // Este estado decide que espacio se esta viendo en cada momento.
  const [espacioActivo, setEspacioActivo] = useState(null);
  // "vista" controla la composicion de la pantalla: solo lista, solo mapa o ambas a la vez.
  const [vista, setVista] = useState('Lista');
  // "modo" afecta solo al mapa: vista normal o edicion con drag & drop y menu contextual.
  const [modo, setModo] = useState('vista');
  const [mesaSeleccionada, setMesaSeleccionada] = useState(null);
  const [celdaMenu, setCeldaMenu] = useState(null);
  const [modoMenu, setModoMenu] = useState(null);
  const [sepOrientacion, setSepOrientacion] = useState('HORIZONTAL');
  const [sepLongitud, setSepLongitud] = useState(1);
  const [reservasHoy, setReservasHoy] = useState([]);
  const [franjaFecha, setFranjaFecha] = useState('');
  const [franjaHora, setFranjaHora] = useState('');
  const [estadoMapaFranja, setEstadoMapaFranja] = useState(null); // MapaEstadoDTO | null

  const { mesas, loading: loadingMesas, error: errorMesas, crearMesa, cambiarEstadoMesa, actualizarPosicionMesa } =
    useMesas(espacioActivo?.id);
  const { separadores, crearSeparador, actualizarPosicionSeparador, eliminarSeparador } =
    useSeparadores(espacioActivo?.id);
  // Estos hooks dependen de espacioActivo: al cambiar de espacio, se recargan sus datos asociados.

  // Declarado antes de los useEffect que lo referencian para evitar TDZ.
  const cerrarMenu = useCallback(() => {
    setCeldaMenu(null);
    setModoMenu(null);
    setSepOrientacion('HORIZONTAL');
    setSepLongitud(1);
  }, []);

  // BUG-004: el contador usa la fecha del filtro activo o el día actual como fallback
  useEffect(() => {
    const fecha = franjaFecha || new Date().toISOString().split('T')[0];
    api.get('/api/reservas/activas', { params: { fecha } })
      .then(({ data }) => setReservasHoy(data))
      .catch(() => {});
  }, [franjaFecha]);

  useEffect(() => {
    if (!franjaFecha || !franjaHora) { setEstadoMapaFranja(null); return; }
    api.get('/api/mapa/estado', { params: { fecha: franjaFecha, hora: franjaHora, comensales: 0 } })
      .then(({ data }) => {
        const estadoMap = {};
        data.mesas.forEach(m => { estadoMap[m.id] = { estadoFranja: m.estadoFranja, seleccionable: false }; });
        setEstadoMapaFranja(estadoMap);
      })
      .catch(() => setEstadoMapaFranja(null));
  }, [franjaFecha, franjaHora]);

  useEffect(() => {
    if (!espacios.length) return;
    const idEstado = location.state?.espacioId;
    if (idEstado) {
      const encontrado = espacios.find((e) => e.id === idEstado);
      if (encontrado) { setEspacioActivo(encontrado); return; }
    }
    setEspacioActivo((prev) => prev ?? espacios[0]);
  }, [espacios]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (location.state?.espacioId) setVista('Mapa');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    cerrarMenu();
  }, [vista, cerrarMenu]);

  const totalComensales = useMemo(
    () => reservasHoy.reduce((sum, r) => sum + (r.numPersonas || 0), 0),
    [reservasHoy]
  );
  const capacidadTotal = useMemo(
    () => mesas.reduce((sum, m) => sum + (m.capacidad || 0), 0),
    [mesas]
  );

  const cambiarEspacio = (esp) => {
    setEspacioActivo(esp);
    setMesaSeleccionada(null);
    cerrarMenu();
  };

  const crearMesaEnEspacio = (datos) =>
    // Se inyecta el espacio activo para que el formulario no tenga que conocer el contexto de la pagina.
    crearMesa({ ...datos, espacio: { id: espacioActivo.id } });

  const crearMesaEnCelda = (datos) =>
    crearMesa({
      ...datos,
      espacio: { id: espacioActivo.id },
      posX: celdaMenu.posX,
      posY: celdaMenu.posY,
      // Estas coordenadas son las que usa despues MapaCanvas para dibujar la mesa.
    }).then(cerrarMenu);

  const handleClickCeldaVacia = (posX, posY) => {
    // Abrir el menu contextual es la forma de crear elementos directamente sobre el plano.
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
      // Igual que con mesas, el espacio se toma del contexto actual de la pagina.
      espacio: { id: espacioActivo.id },
    }).then(cerrarMenu);
  };

  const handleCancelarReserva = (reservaId) => {
    // Desde el panel lateral se sincroniza backend primero y estado local despues.
    api.put(`/api/reservas/${reservaId}/cancelar`)
      .then(() => {
        setReservasHoy((prev) => prev.filter((r) => r.id !== reservaId));
        setMesaSeleccionada(null);
      })
      .catch(() => {});
  };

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

  const vistaLista = (
    <>
      {/* El formulario opera sobre el espacio activo cuando existe uno seleccionado */}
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

  const menuContextual = celdaMenu && modo === 'edicion' && (
    <div style={{
      ...s.menuContextual,
      // Se limita la posicion horizontal para que el popup no se salga del mapa.
      left: Math.min(celdaMenu.posX * CELL_SIZE + 72, GRID_COLS * CELL_SIZE - 220),
      top: celdaMenu.posY * CELL_SIZE,
    }}>
      <div style={s.menuHeader}>
        <span style={s.menuTitulo}>Celda ({celdaMenu.posX}, {celdaMenu.posY})</span>
        <button style={s.btnCerrarMenu} onClick={cerrarMenu}>✕</button>
      </div>

      {!modoMenu && (
        /* Primer nivel del menu: elegir que tipo de elemento se quiere crear */
        <div style={s.menuOpciones}>
          <button style={s.menuBtn} onClick={() => setModoMenu('mesa')}>+ Añadir mesa aquí</button>
          <button style={s.menuBtn} onClick={() => setModoMenu('separador')}>+ Añadir separador</button>
        </div>
      )}

      {modoMenu === 'mesa' && (
        <MesaForm crearMesa={crearMesaEnCelda} onSuccess={cerrarMenu} />
      )}

      {modoMenu === 'separador' && (
        // Subflujo especifico para crear un separador con orientacion y longitud.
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
    <div>
      {/* Barra de controles del mapa */}
      <div style={s.mapaToolbar}>
        <div style={s.comensalesCounter}>
          <span style={s.comensalesNum}>{totalComensales}</span>
          <span style={s.comensalesSep}>/</span>
          <span style={s.comensalesTotal}>{capacidadTotal}</span>
          <span style={s.comensalesLabel}>comensales hoy</span>
        </div>

        {/* Selector de franja horaria para ver estado en cualquier momento */}
        <div style={s.franjaSelector}>
          <span style={{ fontSize: '12px', color: colors.textMuted }}>Ver estado en:</span>
          <input
            type="date"
            value={franjaFecha}
            onChange={e => setFranjaFecha(e.target.value)}
            style={s.franjaInput}
          />
          <input
            type="time"
            value={franjaHora}
            onChange={e => setFranjaHora(e.target.value)}
            style={s.franjaInput}
          />
          {(franjaFecha || franjaHora) && (
            <button
              style={s.btnLimpiarFranja}
              onClick={() => { setFranjaFecha(''); setFranjaHora(''); }}
            >
              ✕
            </button>
          )}
        </div>

        <div style={s.modoToggle}>
          <button
            style={{ ...s.modoBtn, ...(modo === 'vista' ? s.modoBtnActivo : {}) }}
            // En vista se desactivan interacciones de edicion dentro del mapa.
            onClick={() => { setModo('vista'); setCeldaMenu(null); }}
          >
            Vista
          </button>
          <button
            style={{ ...s.modoBtn, ...(modo === 'edicion' ? s.modoBtnActivo : {}) }}
            // En edicion aparecen celdas vacias clicables y drag & drop.
            onClick={() => setModo('edicion')}
          >
            Edición
          </button>
        </div>
      </div>

      <div style={{ position: 'relative' }}>
        <MapaCanvas
          mesas={mesas}
          separadores={separadores}
          modo={modo}
          estadoMesas={estadoMapaFranja}
          // Estos callbacks convierten gestos del usuario en persistencia real en backend.
          onMoverMesa={actualizarPosicionMesa}
          onMoverSeparador={actualizarPosicionSeparador}
          onClickMesa={setMesaSeleccionada}
          onClickCeldaVacia={handleClickCeldaVacia}
          onEliminarSeparador={eliminarSeparador}
        />
        {menuContextual}
      </div>

      <MesaInfoPanel
        mesa={mesaSeleccionada}
        isAdmin={true}
        franjaFecha={franjaFecha}
        franjaHora={franjaHora}
        estadoFranjaInfo={estadoMapaFranja?.[mesaSeleccionada?.id] ?? null}
        onClose={() => setMesaSeleccionada(null)}
        onCancelarReserva={handleCancelarReserva}
        onAnadirReserva={(mesa, fecha, hora) =>
          navigate('/reservas', { state: { mesaPreseleccionada: mesa, fechaPreseleccionada: fecha, horaPreseleccionada: hora } })
        }
      />
    </div>
  );

  return (
    <div style={s.page}>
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

      <SelectorVista vista={vista} onChange={setVista} />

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
  mapaToolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px',
    gap: '16px',
    flexWrap: 'wrap',
  },
  comensalesCounter: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '4px',
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '6px 14px',
  },
  comensalesNum:   { fontSize: '20px', fontWeight: 700, color: colors.accent },
  comensalesSep:   { fontSize: '16px', color: colors.textMuted },
  comensalesTotal: { fontSize: '16px', color: colors.textMuted },
  comensalesLabel: { fontSize: '12px', color: colors.textDisabled, marginLeft: '6px' },
  franjaSelector: {
    display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap',
  },
  franjaInput: {
    padding: '5px 8px', background: colors.surfaceAlt, border: `1px solid ${colors.border}`,
    borderRadius: '6px', color: colors.textPrimary, fontSize: '13px',
  },
  btnLimpiarFranja: {
    background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer', fontSize: '14px',
  },
  modoToggle: {
    display: 'flex',
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    overflow: 'hidden',
  },
  modoBtn: {
    padding: '6px 16px',
    background: 'none',
    border: 'none',
    color: colors.textMuted,
    fontSize: '13px',
    cursor: 'pointer',
  },
  modoBtnActivo: { background: colors.surfaceAlt, color: colors.accent },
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
