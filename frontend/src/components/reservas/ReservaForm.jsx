/*
 * Formulario principal de reservas internas.
 * Coordina datos del cliente, fecha, hora y forma de elegir mesa.
 */
import { useEffect, useState } from 'react';
import { colors } from '../../styles/theme';
import api from '../../services/api';
import MapaPickerModal from '../mapa/MapaPickerModal';
import { getErrorMessage } from '../../utils/errorHandler';

const FORM_INICIAL = {
  nombreCliente: '',
  emailCliente: '',
  telefono: '',
  fecha: '',
  hora: '',
  numPersonas: '',
  notas: '',
};

const MODOS_MESA = ['Auto-asignar', 'Elegir del mapa', 'Elegir de lista'];
const CAMPOS_REQUERIDOS = ['nombreCliente', 'emailCliente', 'fecha', 'hora', 'numPersonas'];
const HORARIO_APERTURA = import.meta.env.VITE_RESERVA_HORARIO_APERTURA || '13:00';
const HORARIO_CIERRE = import.meta.env.VITE_RESERVA_HORARIO_CIERRE || '23:30';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEFONO_RE = /^[+0-9 ()-]{6,20}$/;

function ReservaForm({ crearReserva, onSuccess, mesaInicial = null, fechaInicial = '', horaInicial = '' }) {
  const [form, setForm] = useState({
    ...FORM_INICIAL,
    fecha: fechaInicial,
    hora: horaInicial,
  });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(false);
  const [errorApi, setErrorApi] = useState(null);

  const [modoMesa, setModoMesa] = useState(mesaInicial ? 'Elegir del mapa' : 'Auto-asignar');
  const [mesaElegida, setMesaElegida] = useState(mesaInicial);
  const [mesasDisponibles, setMesasDisponibles] = useState([]);
  const [cargandoMesas, setCargandoMesas] = useState(false);
  const [mostrarMapa, setMostrarMapa] = useState(false);

  const hoy = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (modoMesa !== 'Elegir de lista') return;
    if (!form.fecha || !form.hora || !form.numPersonas) {
      setMesasDisponibles([]);
      return;
    }

    setCargandoMesas(true);
    api.get('/api/mesas/disponibles', {
      params: { fecha: form.fecha, hora: form.hora, comensales: form.numPersonas },
    })
      .then(({ data }) => setMesasDisponibles(data))
      .catch(() => setMesasDisponibles([]))
      .finally(() => setCargandoMesas(false));
  }, [modoMesa, form.fecha, form.hora, form.numPersonas]);

  const validar = () => {
    const nuevosErrores = {};

    CAMPOS_REQUERIDOS.forEach((campo) => {
      if (!form[campo] || String(form[campo]).trim() === '') {
        nuevosErrores[campo] = 'Obligatorio';
      }
    });

    if (form.fecha && form.fecha < hoy) {
      nuevosErrores.fecha = 'La fecha debe ser hoy o posterior';
    }
    if (form.hora && (form.hora < HORARIO_APERTURA || form.hora > HORARIO_CIERRE)) {
      nuevosErrores.hora = `La hora debe estar entre ${HORARIO_APERTURA} y ${HORARIO_CIERRE}`;
    }
    if (form.numPersonas && Number(form.numPersonas) < 1) {
      nuevosErrores.numPersonas = 'Minimo 1';
    }
    if (form.emailCliente && !EMAIL_RE.test(form.emailCliente)) {
      nuevosErrores.emailCliente = 'Email invalido';
    }
    if (form.telefono && !TELEFONO_RE.test(form.telefono)) {
      nuevosErrores.telefono = 'Telefono invalido';
    }
    if (modoMesa !== 'Auto-asignar' && !mesaElegida) {
      nuevosErrores.mesa = 'Selecciona una mesa';
    }

    return nuevosErrores;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((actual) => ({ ...actual, [name]: value }));
    setErrorApi(null);
    setExito(false);
    setErrores((actual) => ({ ...actual, [name]: undefined }));

    if (name === 'fecha' || name === 'hora' || name === 'numPersonas') {
      setMesaElegida(null);
      setErrores((actual) => ({ ...actual, mesa: undefined }));
    }
  };

  const handleCambioModoMesa = (modo) => {
    setModoMesa(modo);
    setMesaElegida(null);
    setErrorApi(null);
    setErrores((actual) => ({ ...actual, mesa: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const erroresValidacion = validar();
    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      return;
    }

    setEnviando(true);
    setErrorApi(null);

    const payload = {
      ...form,
      numPersonas: Number(form.numPersonas),
      mesaId: modoMesa !== 'Auto-asignar' ? mesaElegida?.id ?? null : null,
      autoAsignar: modoMesa === 'Auto-asignar',
    };

    crearReserva(payload)
      .then(() => {
        setForm(FORM_INICIAL);
        setMesaElegida(null);
        setModoMesa('Auto-asignar');
        setExito(true);
        setTimeout(() => setExito(false), 3000);
        onSuccess?.();
      })
      .catch((error) => setErrorApi(getErrorMessage(error)))
      .finally(() => setEnviando(false));
  };

  return (
    <section style={s.card}>
      <h2 style={s.titulo}>Nueva reserva</h2>
      <form onSubmit={handleSubmit} noValidate style={s.form}>
        <div style={s.fila}>
          <Campo label="Nombre del cliente *" name="nombreCliente" value={form.nombreCliente} onChange={handleChange} error={errores.nombreCliente} />
          <Campo label="Email *" name="emailCliente" type="email" value={form.emailCliente} onChange={handleChange} error={errores.emailCliente} />
          <Campo label="Telefono" name="telefono" value={form.telefono} onChange={handleChange} error={errores.telefono} />
        </div>

        <div style={s.fila}>
          <Campo label="Fecha *" name="fecha" type="date" min={hoy} value={form.fecha} onChange={handleChange} error={errores.fecha} />
          <Campo label="Hora *" name="hora" type="time" min={HORARIO_APERTURA} max={HORARIO_CIERRE} value={form.hora} onChange={handleChange} error={errores.hora} />
          <Campo label="N. personas *" name="numPersonas" type="number" min="1" value={form.numPersonas} onChange={handleChange} error={errores.numPersonas} />
        </div>

        <div>
          <label style={s.label}>Asignacion de mesa</label>
          <div style={s.modoMesaTabs}>
            {MODOS_MESA.map((modo) => (
              <button
                key={modo}
                type="button"
                style={{ ...s.modoBtn, ...(modoMesa === modo ? s.modoBtnActivo : {}) }}
                onClick={() => handleCambioModoMesa(modo)}
              >
                {modo}
              </button>
            ))}
          </div>

          {modoMesa === 'Elegir del mapa' && (
            <div style={s.mesaElegidaArea}>
              {mesaElegida
                ? <span style={s.mesaBadge}>Mesa {mesaElegida.numero} - {mesaElegida.zona} (cap. {mesaElegida.capacidad})</span>
                : <span style={{ color: colors.textDisabled, fontSize: '13px' }}>Sin mesa seleccionada</span>
              }
              <button
                type="button"
                style={s.btnAbrirMapa}
                onClick={() => setMostrarMapa(true)}
                disabled={!form.fecha || !form.hora}
              >
                {mesaElegida ? 'Cambiar mesa' : 'Ver mapa'}
              </button>
              {errores.mesa && <span style={s.errorMsg}>{errores.mesa}</span>}
            </div>
          )}

          {modoMesa === 'Elegir de lista' && (
            <div style={{ marginTop: '8px' }}>
              {cargandoMesas
                ? <p style={s.muted}>Buscando mesas disponibles...</p>
                : !form.fecha || !form.hora || !form.numPersonas
                  ? <p style={s.disabledText}>Rellena fecha, hora y numero de personas para ver opciones</p>
                  : mesasDisponibles.length === 0
                    ? <p style={s.errorInline}>No hay mesas disponibles para esa franja</p>
                    : (
                      <select
                        style={s.select}
                        value={mesaElegida?.id ?? ''}
                        onChange={(e) => setMesaElegida(mesasDisponibles.find((m) => m.id === Number(e.target.value)) || null)}
                      >
                        <option value="">Selecciona una mesa</option>
                        {mesasDisponibles.map((mesa) => (
                          <option key={mesa.id} value={mesa.id}>
                            Mesa {mesa.numero} - {mesa.zona} (cap. {mesa.capacidad})
                          </option>
                        ))}
                      </select>
                    )
              }
              {errores.mesa && <span style={s.errorMsg}>{errores.mesa}</span>}
            </div>
          )}
        </div>

        <div>
          <label style={s.label}>Notas</label>
          <textarea name="notas" value={form.notas} onChange={handleChange} style={{ ...s.input, height: '64px', resize: 'vertical' }} />
        </div>

        <div style={s.pie}>
          <button type="submit" disabled={enviando} style={{ ...s.boton, ...(enviando ? s.botonDisabled : {}) }}>
            {enviando ? 'Guardando...' : 'Crear reserva'}
          </button>
          {exito && <span style={s.exito}>Reserva creada.</span>}
          {errorApi && <span style={s.errorApi}>Error: {errorApi}</span>}
        </div>
      </form>

      {mostrarMapa && (
        <MapaPickerModal
          fecha={form.fecha}
          hora={form.hora}
          comensales={form.numPersonas || 1}
          onSeleccionar={(mesa) => { setMesaElegida(mesa); setMostrarMapa(false); }}
          onCerrar={() => setMostrarMapa(false)}
        />
      )}
    </section>
  );
}

function Campo({ label, name, type = 'text', value, onChange, error, min, max }) {
  return (
    <div style={{ flex: 1, minWidth: '160px' }}>
      <label style={s.label}>{label}</label>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        style={{ ...s.input, ...(error ? { borderColor: colors.error } : {}) }}
      />
      {error && <span style={s.errorMsg}>{error}</span>}
    </div>
  );
}

const s = {
  card: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '24px' },
  titulo: { marginTop: 0, marginBottom: '16px', color: colors.accent, fontSize: '16px', fontWeight: 700 },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  fila: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  label: { display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '4px' },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '8px 10px',
    borderRadius: '6px',
    border: `1px solid ${colors.border}`,
    background: colors.surfaceAlt,
    color: colors.textPrimary,
    fontSize: '14px',
  },
  select: {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '6px',
    border: `1px solid ${colors.border}`,
    background: colors.surfaceAlt,
    color: colors.textPrimary,
    fontSize: '14px',
  },
  muted: { color: colors.textMuted, fontSize: '13px', margin: 0 },
  disabledText: { color: colors.textDisabled, fontSize: '12px', margin: 0 },
  errorInline: { color: colors.error, fontSize: '13px', margin: 0 },
  errorMsg: { display: 'block', fontSize: '11px', color: colors.error, marginTop: '3px' },
  pie: { display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' },
  boton: {
    padding: '9px 20px',
    borderRadius: '6px',
    border: 'none',
    background: colors.accent,
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '14px',
  },
  botonDisabled: { opacity: 0.65, cursor: 'not-allowed' },
  exito: { color: colors.success, fontSize: '14px' },
  errorApi: { color: colors.error, fontSize: '14px' },
  modoMesaTabs: { display: 'flex', gap: '4px', marginTop: '4px', marginBottom: '8px', flexWrap: 'wrap' },
  modoBtn: {
    padding: '5px 12px',
    background: 'none',
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    color: colors.textMuted,
    fontSize: '12px',
    cursor: 'pointer',
  },
  modoBtnActivo: { background: colors.surfaceAlt, color: colors.accent, borderColor: colors.accent },
  mesaElegidaArea: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  mesaBadge: {
    background: colors.surfaceAlt,
    border: `1px solid ${colors.accent}`,
    borderRadius: '6px',
    padding: '4px 10px',
    fontSize: '13px',
    color: colors.textPrimary,
  },
  btnAbrirMapa: {
    padding: '5px 12px',
    background: 'none',
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    color: colors.textMuted,
    fontSize: '12px',
    cursor: 'pointer',
  },
};

export default ReservaForm;
