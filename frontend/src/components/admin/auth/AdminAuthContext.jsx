import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setCsrfToken } from '../../../lib/api';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const acceptSession = useCallback((session) => {
    setCsrfToken(session.csrfToken);
    setUser(session.user);
    setPermissions(session.permissions || []);
    setAuthError('');
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      acceptSession(await api('/api/auth/me'));
    } catch (error) {
      setCsrfToken('');
      setUser(null);
      setPermissions([]);
      if (error.status !== 401) setAuthError(error.message);
    } finally {
      setLoading(false);
    }
  }, [acceptSession]);

  useEffect(() => { refresh(); }, [refresh]);

  const login = useCallback(async (credentials) => {
    const result = await api('/api/auth/login', { method:'POST', body:credentials });
    setCsrfToken(result.csrfToken);
    try {
      acceptSession(await api('/api/auth/me'));
    } catch (error) {
      setCsrfToken('');
      setUser(null);
      setPermissions([]);
      throw error;
    }
  }, [acceptSession]);

  const logout = useCallback(async () => {
    await api('/api/auth/logout', { method:'POST' });
    setCsrfToken('');
    setUser(null);
    setPermissions([]);
  }, []);

  const changePassword = useCallback(async (values) => {
    await api('/api/auth/change-password', { method:'POST', body:values });
    setCsrfToken('');
    setUser(null);
    setPermissions([]);
  }, []);

  const value = useMemo(() => ({
    user, permissions, loading, authError, login, logout, changePassword,
    hasPermission: (permission) => permissions.includes(permission),
  }), [user, permissions, loading, authError, login, logout, changePassword]);
  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const value = useContext(AdminAuthContext);
  if (!value) throw new Error('useAdminAuth must be used inside AdminAuthProvider.');
  return value;
}
