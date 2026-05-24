/*
 * Router principal del frontend.
 * Decide que pagina se muestra segun la URL y que rutas requieren sesion.
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import ReservasPage from '../pages/ReservasPage';
import MesasPage from '../pages/MesasPage';
import EspaciosPage from '../pages/EspaciosPage';
import LoginPage from '../pages/LoginPage';
import RegistroPage from '../pages/RegistroPage';
import ReservaPublicaPage from '../pages/ReservaPublicaPage';
import ProtectedRoute from './ProtectedRoute';

function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegistroPage />} />
      <Route path="/reservar/publica" element={<ReservaPublicaPage />} />
      {/* BUG-003: alias de ruta pública sin ProtectedRoute */}
      <Route path="/reserva-publica" element={<ReservaPublicaPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Navigate to="/reservas" replace />} />
        <Route path="/reservas" element={<ReservasPage />} />
        <Route path="/mesas" element={<MesasPage />} />
        <Route path="/espacios" element={<EspaciosPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/reservas" replace />} />
    </Routes>
  );
}

export default AppRouter;
