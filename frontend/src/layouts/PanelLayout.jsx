import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useTheme } from '../hooks/useTheme.js';

export function PanelLayout({ title, children }) {
  const { auth, logout } = useAuth();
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
          <span className="brand__title">{title}</span>
        </div>
        <div className="topbar__actions">
          <span className="topbar__greeting">Merhaba, {auth.ad} {auth.soyad}</span>
          <button type="button" className="theme-toggle" aria-label="Temayı değiştir" onClick={toggle}>
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={handleLogout}>Çıkış Yap</button>
        </div>
      </div>
      <main className="content">
        {children}
      </main>
    </>
  );
}
