import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

function useSeparadores(espacioId) {
  const [separadores, setSeparadores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cargarSeparadores = useCallback(() => {
    if (espacioId == null) return;
    setLoading(true);
    setError(null);
    api.get('/api/separadores', { params: { espacioId } })
      .then((res) => setSeparadores(res.data))
      .catch((msg) => setError(msg))
      .finally(() => setLoading(false));
  }, [espacioId]);

  useEffect(() => {
    cargarSeparadores();
  }, [cargarSeparadores]);

  const crearSeparador = useCallback((datos) => {
    return api.post('/api/separadores', datos)
      .then(() => cargarSeparadores())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarSeparadores]);

  const eliminarSeparador = useCallback((id) => {
    return api.delete(`/api/separadores/${id}`)
      .then(() => cargarSeparadores())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarSeparadores]);

  return { separadores, loading, error, crearSeparador, eliminarSeparador };
}

export default useSeparadores;
