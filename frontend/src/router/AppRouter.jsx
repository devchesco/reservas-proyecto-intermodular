import { Routes, Route, Navigate } from 'react-router-dom';
import ReservasPage from '../pages/ReservasPage';
import MesasPage from '../pages/MesasPage';
import EspaciosPage from '../pages/EspaciosPage';
// import ProtectedRoute from './ProtectedRoute';

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/reservas" replace />} />

      {/* Rutas públicas hoy — para protegerlas cuando haya auth:
          1. Descomentar el import de ProtectedRoute
          2. Envolver las rutas:
             <Route element={<ProtectedRoute />}>
               <Route path="/reservas" element={<ReservasPage />} />
               <Route path="/mesas" element={<MesasPage />} />
             </Route>
      */}
      <Route path="/reservas" element={<ReservasPage />} />
      <Route path="/mesas" element={<MesasPage />} />
      <Route path="/espacios" element={<EspaciosPage />} />

      <Route path="/login" element={<p style={{ padding: '24px' }}>Login próximamente.</p>} />
    </Routes>
  );
}

export default AppRouter;
