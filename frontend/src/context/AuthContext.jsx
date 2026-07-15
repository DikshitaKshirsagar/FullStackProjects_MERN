import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { getApiError } from '../api/axiosConfig';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem(USER_KEY) || 'null'));
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return setInitializing(false);
    api.get('/api/auth/profile').then(({ data }) => { setUser(data); localStorage.setItem(USER_KEY, JSON.stringify(data)); })
      .catch(() => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); setUser(null); })
      .finally(() => setInitializing(false));
  }, []);
  const persist = ({ token, user: nextUser }) => { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(nextUser)); setUser(nextUser); };
  const login = async (payload) => { try { const { data } = await api.post('/api/auth/login', payload); persist(data); return data; } catch (e) { throw new Error(getApiError(e)); } };
  const register = async (payload) => { try { const { data } = await api.post('/api/auth/register', payload); persist(data); return data; } catch (e) { throw new Error(getApiError(e)); } };
  const logout = () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); setUser(null); };
  return <AuthContext.Provider value={useMemo(() => ({ user, initializing, login, register, logout }), [user, initializing])}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
