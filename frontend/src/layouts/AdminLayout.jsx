import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useTheme } from '../hooks/useTheme.js';

const tabClassName = ({ isActive }) => `tab-btn${isActive ? ' active' : ''}`;

export function AdminLayout() {
  const { logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <>
      <div className="topbar">
        <div className="brand">
          <span className="brand__logo">A</span>
          <span className="brand__title">Kayıt Sistemi</span>
        </div>
        <nav className="tabs">
          <NavLink className={tabClassName} to="/ogrenciler">Öğrenciler</NavLink>
          <NavLink className={tabClassName} to="/ogretmenler">Öğretmenler</NavLink>
          <NavLink className={tabClassName} to="/dersler">Dersler</NavLink>
          <NavLink className={tabClassName} to="/kayitlar">Kayıtlar</NavLink>
        </nav>
        <div className="topbar__actions">
          <button type="button" className="theme-toggle" aria-label="Temayı değiştir" onClick={toggle}>
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={handleLogout}>Çıkış Yap</button>
        </div>
      </div>
      <main className="content">
        <Outlet />
      </main>
    </>
  );
}
