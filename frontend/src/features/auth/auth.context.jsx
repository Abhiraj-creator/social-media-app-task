import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, logIn, signUp } from './services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('tp-token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('tp-token')));

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    getCurrentUser(token)
      .then(setUser)
      .catch(() => { localStorage.removeItem('tp-token'); setToken(''); setUser(null); })
      .finally(() => setLoading(false));
  }, [token]);

  const authenticate = useCallback(async (method, values) => {
    const result = await method(values);
    localStorage.setItem('tp-token', result.token);
    setUser(result.user);
    setToken(result.token);
    return result.user;
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    loading,
    signUp: values => authenticate(signUp, values),
    logIn: values => authenticate(logIn, values),
    signOut: () => { localStorage.removeItem('tp-token'); setToken(''); setUser(null); },
  }), [user, token, loading, authenticate]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
