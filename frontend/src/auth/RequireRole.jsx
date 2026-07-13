import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

function homeForRole(rol) {
  if (rol === 'ADMIN') return '/';
  if (rol === 'OGRETMEN') return '/ogretmen-panel';
  return '/ogrenci-panel';
}

export function RequireRole({ roles, children }) {
  const { auth, logout } = useAuth();

  useEffect(() => {
    if (!auth?.token) logout();
  }, [auth, logout]);

  if (!auth?.token) {
    return <Navigate to="/login" replace />;
  }
  if (!roles.includes(auth.rol)) {
    return <Navigate to={homeForRole(auth.rol)} replace />;
  }
  return children;
}
