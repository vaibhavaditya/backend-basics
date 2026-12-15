import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { ENDPOINTS } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await api.get(ENDPOINTS.currentUser);
      setUser(res.data.data);
    } catch (err) {
      console.warn('current-user failed:', err.response?.status, err.response?.data?.message || err.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await api.post(ENDPOINTS.logout);
    } catch (err) {
      // Even if the server call fails (e.g. expired token), log the user out locally.
      console.warn('logout request failed:', err.response?.status, err.message);
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, refresh, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);