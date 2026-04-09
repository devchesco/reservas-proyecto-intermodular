import { NavLink } from 'react-router-dom';
import { colors } from '../../styles/theme';

function Navbar() {
  return (
    <nav style={s.nav}>
      <span style={s.brand}>Reservados</span>
      <div style={s.links}>
        <NavLink to="/reservas" style={({ isActive }) => ({ ...s.link, ...(isActive ? s.active : {}) })}>
          Reservas
        </NavLink>
        <NavLink to="/mesas" style={({ isActive }) => ({ ...s.link, ...(isActive ? s.active : {}) })}>
          Mesas
        </NavLink>
        <NavLink to="/espacios" style={({ isActive }) => ({ ...s.link, ...(isActive ? s.active : {}) })}>
          Espacios
        </NavLink>
      </div>
    </nav>
  );
}

const s = {
  nav: { display: 'flex', alignItems: 'center', gap: '24px', padding: '12px 24px', background: colors.surface, borderBottom: `1px solid ${colors.border}` },
  brand: { fontWeight: 700, fontSize: '18px', color: colors.accent, marginRight: 'auto' },
  links: { display: 'flex', gap: '16px' },
  link: { color: colors.textPrimary, textDecoration: 'none', padding: '4px 12px', borderRadius: '6px', fontSize: '14px' },
  active: { background: colors.surfaceAlt, color: colors.accent },
};

export default Navbar;
