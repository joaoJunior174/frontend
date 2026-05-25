import { createContext, useContext, useMemo, useState } from 'react';
import { api, clearSession, getToken, setSession } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = getToken();
    if (!token) return null;
    return {
      token,
      sellerId: localStorage.getItem('sellerId'),
      username: localStorage.getItem('username') || 'seller',
    };
  });

  const login = async (username, password) => {
    const data = await api.login(username, password);
    setSession({
      accessToken: data.accessToken,
      sellerId: data.sellerId,
      username,
    });
    setUser({
      token: data.accessToken,
      sellerId: data.sellerId,
      username,
    });
    return data;
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user?.token),
      login,
      logout,
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
