/*
 * Hook personalizado para mesas.
 * Se comunica con el backend y simplifica a las paginas operaciones sobre mesas.
 */
import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

function useMesas(espacioId) {
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarMesas = useCallback(() => {
    setLoading(true);
    setError(null);
    // Si existe espacioId, el hook pide solo las mesas de ese espacio.
    const params = espacioId != null ? { espacioId } : {};
    api.get('/api/mesas', { params })
      .then((res) => setMesas(res.data))
      .catch((msg) => setError(msg))
      .finally(() => setLoading(false));
  }, [espacioId]);

  useEffect(() => {
    // Cuando cambia espacioId, el useCallback cambia y fuerza una nueva carga.
    cargarMesas();
  }, [cargarMesas]);

  const crearMesa = useCallback((datos) => {
    // Se normalizan a numero los campos numericos antes de enviarlos.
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
    // El endpoint recibe el nuevo estado como query param, no en el body.
    return api.put(`/api/mesas/${id}/estado`, null, { params: { nuevoEstado } })
      .then(() => cargarMesas())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarMesas]);

  const actualizarPosicionMesa = useCallback((id, posX, posY) => {
    // Actualización optimista: mueve la mesa en local inmediatamente, persiste después.
    setMesas(prev => prev.map(m => m.id === id ? { ...m, posX, posY } : m));
    return api.put(`/api/mesas/${id}/posicion`, { posX, posY })
      .catch((msg) => {
        // Rollback: recarga desde backend si el servidor rechaza la posición.
        cargarMesas();
        setError(msg);
        throw msg;
      });
  }, [cargarMesas]);

  return { mesas, loading, error, crearMesa, cambiarEstadoMesa, actualizarPosicionMesa };
}

export default useMesas;
