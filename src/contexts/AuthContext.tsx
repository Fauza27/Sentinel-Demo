import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { login as apiLogin, refreshToken, logout as apiLogout, clearTokens, isTokenValid } from '@/services/api/auth';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token && isTokenValid(token)) {
      setIsAuthenticated(true);
    } else if (localStorage.getItem('refreshToken')) {
      refreshToken().then(() => setIsAuthenticated(true)).catch(() => clearTokens());
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const response = await apiLogin({ username, password });
    if (response.data) {
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      setIsAuthenticated(true);
    }
  };

  const logout = () => {
    const refreshTokenValue = localStorage.getItem('refreshToken');
    if (refreshTokenValue) apiLogout(refreshTokenValue);
    clearTokens();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
