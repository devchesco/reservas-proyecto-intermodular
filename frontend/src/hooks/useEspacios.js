import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

function useEspacios() {
  const [espacios, setEspacios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarEspacios = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get('/api/espacios')
      .then((res) => setEspacios(res.data))
      .catch((msg) => setError(msg))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    cargarEspacios();
  }, [cargarEspacios]);

  const crearEspacio = useCallback((datos) => {
    return api.post('/api/espacios', datos)
      .then(() => cargarEspacios())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarEspacios]);

  const actualizarEspacio = useCallback((id, datos) => {
    return api.put(`/api/espacios/${id}`, datos)
      .then(() => cargarEspacios())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarEspacios]);

  const desactivarEspacio = useCallback((id) => {
    return api.delete(`/api/espacios/${id}`)
      .then(() => cargarEspacios())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarEspacios]);

  return { espacios, loading, error, crearEspacio, actualizarEspacio, desactivarEspacio };
}

export default useEspacios;
