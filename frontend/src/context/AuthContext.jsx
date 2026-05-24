/*
 * Contexto global de autenticacion.
 * Permite compartir usuario, login y logout entre componentes sin pasar props manualmente.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isAuthenticated = user !== null;
  // En la politica actual del proyecto, cualquier usuario autenticado actua como encargado.
  // Se mantiene el nombre isAdmin porque muchos componentes ya lo usan para mostrar acciones de gestion.
  const isAdmin = isAuthenticated;

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  // Redirige al login sin full-reload cuando el interceptor detecta 401.
  useEffect(() => {
    const handler = () => { logout(); navigate('/login'); };
    window.addEventListener('session:expired', handler);
    return () => window.removeEventListener('session:expired', handler);
  }, [logout, navigate]);

  const login = async (credentials) => {
    setLoading(true);
    try {
      // El backend devuelve token y datos del usuario en un solo payload.
      const { data } = await api.post('/api/usuarios/login', credentials);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Cualquier componente hijo podra usar useAuth() para acceder a estos valores.
    <AuthContext.Provider value={{ user, isAuthenticated, isAdmin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
