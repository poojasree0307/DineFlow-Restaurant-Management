import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lt_user')) || null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('lt_token') || '');
  const [loading, setLoading] = useState(true);

  const storeAuth = (data) => {
    localStorage.setItem('lt_token', data.token);
    localStorage.setItem('lt_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const clearAuth = () => {
    localStorage.removeItem('lt_token');
    localStorage.removeItem('lt_user');
    setToken('');
    setUser(null);
  };

  // Verify stored token on first load
  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        setUser(data.user);
        localStorage.setItem('lt_user', JSON.stringify(data.user));
      } catch {
        clearAuth();
      } finally {
        setLoading(false);
      }
    };
    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle session expiry triggered from the axios interceptor
  useEffect(() => {
    const handleExpiry = () => {
      clearAuth();
      toast.info('Your session has expired. Please log in again.');
    };
    window.addEventListener('lt_auth_expired', handleExpiry);
    return () => window.removeEventListener('lt_auth_expired', handleExpiry);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    storeAuth(data);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    storeAuth(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearAuth();
  }, []);

  const updateUser = useCallback((updated) => {
    setUser(updated);
    localStorage.setItem('lt_user', JSON.stringify(updated));
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, isAdmin: user?.role === 'admin', login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
