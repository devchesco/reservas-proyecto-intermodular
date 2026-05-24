/*
 * Componente raiz del frontend.
 * Conecta el provider de autenticacion, el router y la estructura general de la UI.
 */
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import AppRouter from './router/AppRouter';
import { colors } from './styles/theme';
import './App.css';

// BUG-003: /reserva-publica añadida para que Navbar no se muestre en esa ruta
const PUBLIC_PATHS = ['/login', '/registro', '/reservar/publica', '/reserva-publica'];

function Layout() {
  const location = useLocation();
  const isPublic = PUBLIC_PATHS.includes(location.pathname);

  return (
    <div style={{ minHeight: '100vh', background: colors.bg, color: colors.textPrimary, fontFamily: 'system-ui, sans-serif' }}>
      {!isPublic && <Navbar />}
      <AppRouter />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
