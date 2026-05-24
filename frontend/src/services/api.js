/*
 * Servicio compartido de API.
 * Centraliza llamadas HTTP, token JWT y manejo comun de errores para todo el frontend.
 */
import axios from 'axios';
import { getErrorMessage } from '../utils/errorHandler';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8082',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  // Todas las pantallas reutilizan esta insercion automatica del token.
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Evento personalizado para que AuthContext navegue sin romper el SPA.
      window.dispatchEvent(new Event('session:expired'));
    }
    return Promise.reject(getErrorMessage(error));
  }
);

export default api;
