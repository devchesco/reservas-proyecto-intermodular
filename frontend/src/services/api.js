import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8082',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de request — preparado para auth
// Cuando se implemente login, leer el token aquí y añadirlo
api.interceptors.request.use((config) => {
  const token = null; // TODO: leer de AuthContext o localStorage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de response — manejo de errores centralizado
// Los hooks reciben solo datos limpios o un string de error, nunca AxiosError
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const mensaje =
      error.response?.data?.message ||
      error.response?.data ||
      error.message ||
      'Error desconocido';
    return Promise.reject(typeof mensaje === 'string' ? mensaje : JSON.stringify(mensaje));
  }
);

export default api;
