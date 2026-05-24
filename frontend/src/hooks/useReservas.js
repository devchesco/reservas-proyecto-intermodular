/*
 * Hook personalizado para reservas.
 * Agrupa listado, filtro y acciones como confirmar, cancelar o eliminar.
 */
import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { getErrorMessage } from '../utils/errorHandler';

function useReservas() {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtroFecha, setFiltroFecha] = useState('');

  const cargarReservas = useCallback((fecha = '') => {
    setLoading(true);
    setError(null);
    const params = fecha ? { fecha } : {};
    api.get('/api/reservas', { params })
      .then((res) => setReservas(res.data))
      .catch((msg) => {
        setError(getErrorMessage(msg));
        setTimeout(() => setError(null), 5000);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // El listado se recarga automaticamente cuando cambia el filtro de fecha.
    cargarReservas(filtroFecha);
  }, [cargarReservas, filtroFecha]);

  const setError5s = (msg) => {
    setError(getErrorMessage(msg));
    setTimeout(() => setError(null), 5000);
  };

  const crearReserva = useCallback((datos) => {
    // Se normalizan algunos tipos antes de llamar al backend.
    const payload = {
      ...datos,
      fecha: String(datos.fecha),
      numPersonas: Number(datos.numPersonas),
    };
    return api.post('/api/reservas', payload)
      .then(() => cargarReservas(filtroFecha))
      .catch((msg) => { setError5s(msg); throw msg; });
  }, [cargarReservas, filtroFecha]);

  const confirmarReserva = useCallback((id) =>
    api.put(`/api/reservas/${id}/confirmar`)
      .then(() => cargarReservas(filtroFecha))
      .catch((msg) => { setError5s(msg); throw msg; }),
  [cargarReservas, filtroFecha]);

  const cancelarReserva = useCallback((id) =>
    api.put(`/api/reservas/${id}/cancelar`)
      .then(() => cargarReservas(filtroFecha))
      .catch((msg) => { setError5s(msg); throw msg; }),
  [cargarReservas, filtroFecha]);

  const marcarNoShow = useCallback((id) =>
    api.put(`/api/reservas/${id}/no-presentado`)
      .then(() => cargarReservas(filtroFecha))
      .catch((msg) => { setError5s(msg); throw msg; }),
  [cargarReservas, filtroFecha]);

  const eliminarReserva = useCallback((id) =>
    api.delete(`/api/reservas/${id}`)
      .then(() => cargarReservas(filtroFecha))
      .catch((msg) => { setError5s(msg); throw msg; }),
  [cargarReservas, filtroFecha]);

  return {
    reservas, loading, error,
    filtroFecha, setFiltroFecha,
    crearReserva, confirmarReserva, cancelarReserva,
    marcarNoShow, eliminarReserva,
  };
}

export default useReservas;
