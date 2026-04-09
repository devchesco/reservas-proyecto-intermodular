import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const isAuthenticated = user !== null;

  // TODO: llamar a POST /api/usuarios/login, guardar token y setUser
  const login = async (credentials) => {
    setLoading(true);
    try {
      // const { data } = await api.post('/api/usuarios/login', credentials);
      // setUser(data);
    } finally {
      setLoading(false);
    }
  };

  // TODO: limpiar token de localStorage y redirigir a /login
  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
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
