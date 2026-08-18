import React, { createContext, useState, useContext, useEffect } from 'react';
import apiClient from '../api/client';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('access_token'));

  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadUser = async () => {
    try {
      console.log('🔄 Loading user from token...');
      const response = await apiClient.get('/auth/me');
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      console.log('✅ User loaded:', response.data);
    } catch (error) {
      console.error('Error loading user:', error);
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      console.log('🔐 Attempting login for:', username);
      
      const formData = new FormData();
      formData.append('username', username);
      formData.append('password', password);
      
      const response = await apiClient.post('/auth/login', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('✅ Login response received');
      
      const { access_token, user: userData } = response.data;
      
      // Store token and user data
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(access_token);
      setUser(userData);
      
      console.log('✅ User set in context:', userData);
      console.log('✅ User role:', userData.role);
      
      toast.success(`Welcome back, ${userData.username}!`);
      
      return { success: true, user: userData };
      
    } catch (error) {
      console.error('❌ Login error:', error);
      const message = error.response?.data?.detail || 'Login failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully');
  };

  const register = async (userData) => {
    try {
      const response = await apiClient.post('/auth/register', userData);
      toast.success('Registration successful! Please login.');
      return { success: true, user: response.data };
    } catch (error) {
      const message = error.response?.data?.detail || 'Registration failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const hasRole = (roles) => {
    if (!user) return false;
    if (!Array.isArray(roles)) roles = [roles];
    return roles.includes(user.role);
  };

  const getDefaultRoute = () => {
    if (!user) {
      console.log('⚠️ No user found, returning /login');
      return '/login';
    }
    
    console.log('🔍 Getting default route for role:', user.role);
    
    switch(user.role) {
      case 'producer':
        return '/';
      case 'distributor':
        return '/distributor-dashboard';
      case 'retailer':
        return '/retailer-dashboard';
      default:
        return '/';
    }
  };

  const value = {
    user,
    loading,
    token,
    login,
    logout,
    register,
    hasRole,
    getDefaultRoute,
    isAuthenticated: !!user,
    isProducer: user?.role === 'producer',
    isDistributor: user?.role === 'distributor' || user?.role === 'producer',
    isRetailer: user?.role === 'retailer' || user?.role === 'distributor' || user?.role === 'producer',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};