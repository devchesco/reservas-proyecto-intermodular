import { useState, useEffect } from 'react';
import { colors } from '../../styles/theme';

function EspacioForm({ espacio = null, onSuccess }) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [capacidadTotal, setCapacidadTotal] = useState('');
  const [errorNombre, setErrorNombre] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (espacio) {
      setNombre(espacio.nombre || '');
      setDescripcion(espacio.descripcion || '');
      setCapacidadTotal(espacio.capacidadTotal != null ? String(espacio.capacidadTotal) : '');
    }
  }, [espacio]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setErrorNombre('El nombre es obligatorio');
      return;
    }
    setErrorNombre('');
    setSubmitting(true);

    const datos = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      capacidadTotal: capacidadTotal !== '' ? Number(capacidadTotal) : null,
    };

    onSuccess(datos).finally(() => setSubmitting(false));
  };

  const esEdicion = espacio != null;

  return (
    <form onSubmit={handleSubmit} style={s.form}>
      <div style={s.campo}>
        <label style={s.label}>Nombre *</label>
        <input
          style={{ ...s.input, ...(errorNombre ? s.inputError : {}) }}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej: Terraza Norte"
        />
        {errorNombre && <span style={s.error}>{errorNombre}</span>}
      </div>

      <div style={s.campo}>
        <label style={s.label}>Descripción</label>
        <input
          style={s.input}
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Descripción opcional"
        />
      </div>

      <div style={s.campo}>
        <label style={s.label}>Capacidad total</label>
        <input
          style={s.input}
          type="number"
          min="1"
          value={capacidadTotal}
          onChange={(e) => setCapacidadTotal(e.target.value)}
          placeholder="Ej: 30"
        />
      </div>

      <button type="submit" style={s.btn} disabled={submitting}>
        {submitting ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear espacio'}
      </button>
    </form>
  );
}

const s = {
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  campo: { display: 'flex', flexDirection: 'column', gap: '4px' },
  label: { fontSize: '13px', color: colors.textMuted },
  input: {
    padding: '8px 10px',
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    color: colors.textPrimary,
    fontSize: '14px',
    outline: 'none',
  },
  inputError: { borderColor: colors.error },
  error: { fontSize: '12px', color: colors.error },
  btn: {
    padding: '8px 16px',
    background: colors.accent,
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    cursor: 'pointer',
    alignSelf: 'flex-start',
  },
};

export default EspacioForm;
