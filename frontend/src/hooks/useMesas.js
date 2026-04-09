import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

function useMesas(espacioId) {
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarMesas = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = espacioId != null ? { espacioId } : {};
    api.get('/api/mesas', { params })
      .then((res) => setMesas(res.data))
      .catch((msg) => setError(msg))
      .finally(() => setLoading(false));
  }, [espacioId]);

  useEffect(() => {
    cargarMesas();
  }, [cargarMesas]);

  const crearMesa = useCallback((datos) => {
    const payload = {
      ...datos,
      numero: Number(datos.numero),
      capacidad: Number(datos.capacidad),
    };
    return api.post('/api/mesas', payload)
      .then(() => cargarMesas())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarMesas]);

  const cambiarEstadoMesa = useCallback((id, nuevoEstado) => {
    return api.put(`/api/mesas/${id}/estado`, null, { params: { nuevoEstado } })
      .then(() => cargarMesas())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarMesas]);

  const actualizarPosicionMesa = useCallback((id, posX, posY) => {
    return api.put(`/api/mesas/${id}/posicion`, { posX, posY })
      .then(() => cargarMesas())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarMesas]);

  return { mesas, loading, error, crearMesa, cambiarEstadoMesa, actualizarPosicionMesa };
}

export default useMesas;
