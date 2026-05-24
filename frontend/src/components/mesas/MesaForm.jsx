/*
 * Formulario de mesas.
 * Recoge datos basicos y delega la persistencia real a la funcion crearMesa recibida por props.
 */
import { useState } from 'react';
import { colors } from '../../styles/theme';

const ZONAS = ['INTERIOR', 'TERRAZA', 'BARRA', 'PRIVADO'];

const FORM_INICIAL = {
  numero: '',
  capacidad: '',
  zona: 'INTERIOR',
  descripcion: '',
};

function MesaForm({ crearMesa, onSuccess }) {
  // Estado local del formulario antes de construir el payload final.
  const [form, setForm] = useState(FORM_INICIAL);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(false);
  const [errorApi, setErrorApi] = useState(null);

  // BUG-02: validación client-side antes de cualquier llamada HTTP
  const validar = () => {
    const e = {};
    // El numero identifica a la mesa en interfaz y operativa, por eso se exige entero positivo.
    if (!form.numero || String(form.numero).trim() === '') {
      e.numero = 'Este campo es obligatorio';
    } else if (!Number.isInteger(Number(form.numero)) || Number(form.numero) < 1) {
      e.numero = 'Debe ser un número entero mayor que 0';
    }
    if (!form.capacidad || String(form.capacidad).trim() === '') {
      // La capacidad es clave para disponibilidad y asignacion de reservas.
      e.capacidad = 'Este campo es obligatorio';
    } else if (!Number.isInteger(Number(form.capacidad)) || Number(form.capacidad) < 1) {
      e.capacidad = 'Debe ser un número entero mayor que 0';
    }
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Se actualiza solo la propiedad cambiada y se limpia su error si existia.
    setForm({ ...form, [name]: value });
    if (errores[name]) setErrores({ ...errores, [name]: undefined });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const erroresValidacion = validar();
    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      return; // no se hace ninguna llamada HTTP
    }
    setEnviando(true);
    setErrorApi(null);
    // La persistencia real queda en la prop crearMesa para no acoplar el formulario a una pagina concreta.
    crearMesa(form)
      .then(() => {
        setForm(FORM_INICIAL);
        setExito(true);
        setTimeout(() => setExito(false), 3000);
        onSuccess?.();
      })
      .catch((msg) => {
        // BUG-005: error de número duplicado se muestra bajo el campo Número, no como error genérico
        if (typeof msg === 'string' && msg.includes('ese número')) {
          setErrores(prev => ({ ...prev, numero: msg }));
        } else {
          setErrorApi(msg);
        }
      })
      .finally(() => setEnviando(false));
  };

  return (
    <section style={s.card}>
      <h2 style={s.titulo}>Nueva mesa</h2>
      <form onSubmit={handleSubmit} noValidate style={s.form}>
        <div style={s.fila}>
          <Campo label="Número *" name="numero" type="number" min="1" value={form.numero} onChange={handleChange} error={errores.numero} />
          <Campo label="Capacidad *" name="capacidad" type="number" min="1" value={form.capacidad} onChange={handleChange} error={errores.capacidad} />
          <div style={{ flex: 1, minWidth: '140px' }}>
            <label style={s.label}>Zona</label>
            <select name="zona" value={form.zona} onChange={handleChange} style={s.input}>
              {ZONAS.map((z) => <option key={z}>{z}</option>)}
            </select>
          </div>
          <Campo label="Descripción" name="descripcion" value={form.descripcion} onChange={handleChange} />
        </div>
        <div style={s.pie}>
          <button type="submit" disabled={enviando} style={s.boton}>
            {enviando ? 'Guardando...' : 'Crear mesa'}
          </button>
          {exito && <span style={{ color: colors.success, fontSize: '14px' }}>Mesa creada correctamente.</span>}
          {errorApi && <span style={{ color: colors.error, fontSize: '14px' }}>Error: {errorApi}</span>}
        </div>
      </form>
    </section>
  );
}

function Campo({ label, name, type = 'text', value, onChange, error, min }) {
  return (
    <div style={{ flex: 1, minWidth: '140px' }}>
      <label style={s.label}>{label}</label>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        min={min}
        style={{ ...s.input, ...(error ? { borderColor: colors.error } : {}) }}
      />
      {/* Cada Campo decide por si mismo si debe pintar un mensaje de error */}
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

export default MesaForm;
