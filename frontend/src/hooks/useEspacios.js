/*
 * Hook personalizado para espacios.
 * Encapsula estado, carga de datos y operaciones CRUD contra /api/espacios.
 */
import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

function useEspacios() {
  const [espacios, setEspacios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarEspacios = useCallback(() => {
    // Cada recarga resetea loading y error para que la UI refleje el nuevo intento.
    setLoading(true);
    setError(null);
    api.get('/api/espacios')
      .then((res) => setEspacios(res.data))
      .catch((msg) => setError(msg))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // El hook carga automaticamente al montarse por primera vez.
    cargarEspacios();
  }, [cargarEspacios]);

  const crearEspacio = useCallback((datos) => {
    // Tras crear se vuelve a pedir la lista para mantener la fuente de verdad en backend.
    return api.post('/api/espacios', datos)
      .then(() => cargarEspacios())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarEspacios]);

  const actualizarEspacio = useCallback((id, datos) => {
    // Igual que en crear, se recarga para evitar estados locales desincronizados.
    return api.put(`/api/espacios/${id}`, datos)
      .then(() => cargarEspacios())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarEspacios]);

  const desactivarEspacio = useCallback((id) => {
    // Desactivar usa DELETE porque ese es el contrato del backend para baja logica.
    return api.delete(`/api/espacios/${id}`)
      .then(() => cargarEspacios())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarEspacios]);

  return { espacios, loading, error, crearEspacio, actualizarEspacio, desactivarEspacio };
}

export default useEspacios;
