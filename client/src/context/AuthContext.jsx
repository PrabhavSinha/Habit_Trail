import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('habittrail-token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    api('/auth/me', { token }).then(({ user: restored }) => setUser(restored)).catch(() => {
      localStorage.removeItem('habittrail-token'); setToken(null); setUser(null);
    }).finally(() => setLoading(false));
  }, [token]);

  const value = useMemo(() => ({
    token, user, loading,
    async authenticate(mode, form) {
      const result = await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) });
      localStorage.setItem('habittrail-token', result.token); setToken(result.token); setUser(result.user);
    },
    signOut() { localStorage.removeItem('habittrail-token'); setToken(null); setUser(null); },
  }), [token, user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
