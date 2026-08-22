import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('dayflow_token') || null);
  const [loading, setLoading] = useState(true);

  // Restore session on app start or refresh
  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem('dayflow_token');
    if (!storedToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.auth.getMe();
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        throw new Error('Session invalid');
      }
    } catch (error) {
      console.warn('[AuthContext] Session restore failed:', error.message);
      localStorage.removeItem('dayflow_token');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const response = await api.auth.login({ email, password });
    if (response.success && response.data) {
      const { token: newToken, user: userData } = response.data;
      localStorage.setItem('dayflow_token', newToken);
      setToken(newToken);
      setUser(userData);
      return userData;
    }
    throw new Error(response.message || 'Login failed');
  };

  const register = async (userData) => {
    const response = await api.auth.register(userData);
    if (response.success && response.data) {
      const { token: newToken, user: newUser } = response.data;
      localStorage.setItem('dayflow_token', newToken);
      setToken(newToken);
      setUser(newUser);
      return newUser;
    }
    throw new Error(response.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('dayflow_token');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user && !!token,
    isHR: user?.role === 'HR',
    login,
    register,
    logout,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
