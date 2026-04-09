import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

function useReservas() {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarReservas = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get('/api/reservas')
      .then((res) => setReservas(res.data))
      .catch((msg) => setError(msg))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    cargarReservas();
  }, [cargarReservas]);

  // BUG-01: fecha llega del input type="date" como string YYYY-MM-DD.
  // Se envía directamente sin transformar para que LocalDate lo deserialice correctamente.
  // numPersonas se convierte explícitamente a número entero.
  const crearReserva = useCallback((datos) => {
    const payload = {
      ...datos,
      fecha: String(datos.fecha),       // garantiza string, nunca Date object
      numPersonas: Number(datos.numPersonas),
    };
    return api.post('/api/reservas', payload)
      .then(() => cargarReservas())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarReservas]);

  const confirmarReserva = useCallback((id) => {
    return api.put(`/api/reservas/${id}/confirmar`)
      .then(() => cargarReservas())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarReservas]);

  const cancelarReserva = useCallback((id) => {
    return api.put(`/api/reservas/${id}/cancelar`)
      .then(() => cargarReservas())
      .catch((msg) => { setError(msg); throw msg; });
  }, [cargarReservas]);

  return { reservas, loading, error, crearReserva, confirmarReserva, cancelarReserva };
}

export default useReservas;
