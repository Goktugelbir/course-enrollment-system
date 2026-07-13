import { createContext, useCallback, useContext, useState } from 'react';

const AUTH_KEY = 'academix-auth';
const AuthContext = createContext(null);

function readAuth() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY));
  } catch (e) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth);

  const login = useCallback((authResponse) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(authResponse || {}));
    setAuth(authResponse);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY);
    setAuth(null);
  }, []);

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
