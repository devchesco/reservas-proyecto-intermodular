/*
 * Componente de navegacion principal.
 * Muestra enlaces del panel autenticado y acciones relacionadas con la sesion del usuario.
 */
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';

function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const [logoError, setLogoError] = useState(false);
  // user y logout llegan del contexto global de autenticacion.
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    // Cierra sesion en el contexto y despues redirige a la pantalla publica de login.
    logout();
    navigate('/login', { replace: true });
  };

  // NavLink entrega isActive para remarcar visualmente la ruta actual.
  const linkStyle = ({ isActive }) => ({
    ...s.link,
    ...(isActive ? s.active : {}),
  });

  return (
    <nav style={s.nav}>
      <div style={s.brandWrap}>
        {!logoError && (
          <img
            src="/logo-reservados.png"
            alt="Reservados"
            style={s.logo}
            onError={() => setLogoError(true)}
          />
        )}
        {logoError && <span style={s.brand}>Reservados</span>}
      </div>

      {/* Links — desktop */}
      <div style={s.links} className="nav-links-desktop">
        <NavLink to="/reservas" style={linkStyle}>Reservas</NavLink>
        <NavLink to="/mesas"    style={linkStyle}>Mesas</NavLink>
        <NavLink to="/espacios" style={linkStyle}>Espacios</NavLink>
      </div>

      {/* Usuario + logout — desktop */}
      <div style={s.userArea} className="nav-links-desktop">
        {user && (
          <>
            <span style={s.userName}>{user.nombre}</span>
            <button onClick={handleLogout} style={s.logoutBtn}>
              Salir
            </button>
          </>
        )}
      </div>

      {/* Botón hamburguesa — móvil */}
      <button
        style={s.hamburguesa}
        className="nav-hamburguesa"
        // En movil el estado abierto controla si se muestra el menu desplegable.
        onClick={() => setAbierto((a) => !a)}
        aria-label="Menú"
      >
        {abierto ? '✕' : '☰'}
      </button>

      {/* Menú desplegable — móvil */}
      {abierto && (
        <div style={s.menuMovil} className="nav-menu-movil">
          <NavLink to="/reservas" style={linkStyle} onClick={() => setAbierto(false)}>Reservas</NavLink>
          <NavLink to="/mesas"    style={linkStyle} onClick={() => setAbierto(false)}>Mesas</NavLink>
          <NavLink to="/espacios" style={linkStyle} onClick={() => setAbierto(false)}>Espacios</NavLink>
          {user && (
            <button
              // En movil se cierra el menu antes de ejecutar el logout.
              onClick={() => { setAbierto(false); handleLogout(); }}
              style={{ ...s.logoutBtn, textAlign: 'left', marginTop: '4px' }}
            >
              Salir ({user.nombre})
            </button>
          )}
        </div>
      )}
    </nav>
  );
}

const s = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: '12px 24px',
    background: colors.surface,
    borderBottom: `1px solid ${colors.border}`,
    position: 'relative',
    flexWrap: 'wrap',
  },
  brandWrap: { display: 'flex', alignItems: 'center', minHeight: 34, marginRight: 'auto' },
  brand:    { fontWeight: 800, fontSize: '18px', color: colors.accent },
  logo:     { height: 34, width: 'auto', display: 'block' },
  links:    { display: 'flex', gap: '16px' },
  link:     { color: colors.textPrimary, textDecoration: 'none', padding: '4px 12px', borderRadius: '6px', fontSize: '14px' },
  active:   { background: colors.surfaceAlt, color: colors.accent },
  userArea: { display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto' },
  userName: { color: colors.textMuted, fontSize: '13px' },
  logoutBtn: {
    background: 'none',
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    color: colors.textMuted,
    fontSize: '13px',
    padding: '4px 12px',
    cursor: 'pointer',
  },
  hamburguesa: {
    display: 'none',
    background: 'none',
    border: 'none',
    color: colors.textPrimary,
    fontSize: '20px',
    cursor: 'pointer',
    padding: '4px 8px',
  },
  menuMovil: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    width: '100%',
    paddingTop: '8px',
    borderTop: `1px solid ${colors.border}`,
  },
};

export default Navbar;
