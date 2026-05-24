/*
 * Hook personalizado para separadores del mapa.
 * Mantiene el mismo patron de organizacion que el resto del frontend.
 */
import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

function useSeparadores(espacioId) {
  const [separadores, setSeparadores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cargarSeparadores = useCallback(() => {
    // Sin espacio activo no hay contexto suficiente para pedir separadores.
    if (espacioId == null) return;
    setLoading(true);
    setError(null);
    api.get('/api/separadores', { params: { espacioId } })
      .then((res) => setSeparadores(res.data))
      .catch((msg) => setError(msg))
      .finally(() => setLoading(false));
  }, [espacioId]);

  useEffect(() => {
    // Se recarga automaticamente al cambiar el espacio activo.
    cargarSeparadores();
  }, [cargarSeparadores]);

  const crearSeparador = useCallback((datos) => {
    return api.post('/api/separadores', datos)
      .then(() => cargarSeparadores())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarSeparadores]);

  const actualizarPosicionSeparador = useCallback((id, posX, posY) => {
    // Actualización optimista: mueve el separador en local inmediatamente, persiste después.
    setSeparadores(prev => prev.map(s => s.id === id ? { ...s, posX, posY } : s));
    return api.put(`/api/separadores/${id}/posicion`, { posX, posY })
      .catch((msg) => {
        // Rollback: recarga desde backend si el servidor rechaza la posición.
        cargarSeparadores();
        setError(msg);
        throw msg;
      });
  }, [cargarSeparadores]);

  const eliminarSeparador = useCallback((id) => {
    return api.delete(`/api/separadores/${id}`)
      .then(() => cargarSeparadores())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarSeparadores]);

  return { separadores, loading, error, crearSeparador, actualizarPosicionSeparador, eliminarSeparador };
}

export default useSeparadores;
