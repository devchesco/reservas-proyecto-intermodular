import { useState } from 'react';
import { colors } from '../../styles/theme';

const FORM_INICIAL = {
  nombreCliente: '',
  emailCliente: '',
  telefono: '',
  fecha: '',
  hora: '',
  numPersonas: '',
  notas: '',
};

const CAMPOS_REQUERIDOS = ['nombreCliente', 'emailCliente', 'fecha', 'hora', 'numPersonas'];

function ReservaForm({ crearReserva, onSuccess }) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(false);
  const [errorApi, setErrorApi] = useState(null);

  const validar = () => {
    const nuevosErrores = {};
    CAMPOS_REQUERIDOS.forEach((campo) => {
      if (!form[campo] || String(form[campo]).trim() === '') {
        nuevosErrores[campo] = 'Este campo es obligatorio';
      }
    });
    if (form.numPersonas && Number(form.numPersonas) < 1) {
      nuevosErrores.numPersonas = 'Debe ser al menos 1';
    }
    return nuevosErrores;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errores[name]) setErrores({ ...errores, [name]: undefined });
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
    crearReserva(form)
      .then(() => {
        setForm(FORM_INICIAL);
        setExito(true);
        setTimeout(() => setExito(false), 3000);
        onSuccess?.();
      })
      .catch((msg) => setErrorApi(msg))
      .finally(() => setEnviando(false));
  };

  return (
    <section style={s.card}>
      <h2 style={s.titulo}>Nueva reserva</h2>
      <form onSubmit={handleSubmit} noValidate style={s.form}>
        <div style={s.fila}>
          <Campo label="Nombre del cliente *" name="nombreCliente" value={form.nombreCliente} onChange={handleChange} error={errores.nombreCliente} />
          <Campo label="Email *" name="emailCliente" type="email" value={form.emailCliente} onChange={handleChange} error={errores.emailCliente} />
          <Campo label="Teléfono" name="telefono" value={form.telefono} onChange={handleChange} />
        </div>
        <div style={s.fila}>
          <Campo label="Fecha *" name="fecha" type="date" value={form.fecha} onChange={handleChange} error={errores.fecha} />
          <Campo label="Hora *" name="hora" type="time" value={form.hora} onChange={handleChange} error={errores.hora} />
          <Campo label="N.º personas *" name="numPersonas" type="number" min="1" value={form.numPersonas} onChange={handleChange} error={errores.numPersonas} />
        </div>
        <div>
          <label style={s.label}>Notas</label>
          <textarea name="notas" value={form.notas} onChange={handleChange} style={{ ...s.input, height: '64px', resize: 'vertical' }} />
        </div>
        <div style={s.pie}>
          <button type="submit" disabled={enviando} style={s.boton}>
            {enviando ? 'Guardando...' : 'Crear reserva'}
          </button>
          {exito && <span style={{ color: colors.success, fontSize: '14px' }}>Reserva creada correctamente.</span>}
          {errorApi && <span style={{ color: colors.error, fontSize: '14px' }}>Error: {errorApi}</span>}
        </div>
      </form>
    </section>
  );
}

function Campo({ label, name, type = 'text', value, onChange, error, min }) {
  return (
    <div style={{ flex: 1, minWidth: '160px' }}>
      <label style={s.label}>{label}</label>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        min={min}
        style={{ ...s.input, ...(error ? { borderColor: colors.error } : {}) }}
      />
      {error && <span style={s.errorMsg}>{error}</span>}
    </div>
  );
}

const s = {
  card: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '10px', padding: '24px' },
  titulo: { marginTop: 0, marginBottom: '16px', color: colors.accent, fontSize: '16px', fontWeight: 600 },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  fila: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  label: { display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '4px' },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '7px 10px',
    borderRadius: '6px',
    border: `1px solid ${colors.border}`,
    background: colors.surfaceAlt,
    color: colors.textPrimary,
    fontSize: '14px',
  },
  errorMsg: { display: 'block', fontSize: '11px', color: colors.error, marginTop: '3px' },
  pie: { display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' },
  boton: {
    padding: '8px 20px',
    borderRadius: '6px',
    border: 'none',
    background: colors.accent,
    color: colors.bg,
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: '14px',
  },
};

export default ReservaForm;
