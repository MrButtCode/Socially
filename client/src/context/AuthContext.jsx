import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('socially_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const response = await api.get('/auth/me');
        if (active) setUser(response.data.user);
      } catch {
        localStorage.removeItem('socially_token');
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []); // Restore once when the app starts.

  async function login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('socially_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(details) {
    const { data } = await api.post('/auth/register', details);
    localStorage.setItem('socially_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem('socially_token');
    setToken(null);
    setUser(null);
  }

  // setUser is exposed so pages (e.g. Edit profile) can update the header instantly.
  const value = useMemo(() => ({ user, setUser, token, loading, login, register, logout }), [user, token, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
