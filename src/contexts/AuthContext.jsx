import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/xapi';
import toast from 'react-hot-toast';
import { getUserProfileRequest, putUserPasswordRequest, putUserProfileRequest } from '../services/requests/User';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Set up axios interceptor for token
  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
      loadUser();
    } else {
      delete api.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const loadUser = async () => {
    getUserProfileRequest({
      setIsLoading: setLoading,
      setData: (data) => setUser(data.user),
      onFailure: (error) => {
        console.error('Failed to load user:', error.data.message);
        logout();
      }
    });
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { token, user } = response.data;
      setToken(token);
      setUser(user);
      toast.success('Registration successful! Welcome to Rentora! 🎉');
      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;
      setToken(token);
      setUser(user);
      toast.success(`Welcome back, ${user.full_name}! 👋`);
      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
    toast.success('Logged out successfully');
  };

  const updateProfile = async (data) => {
    let result = {}
    await putUserProfileRequest({
      body: data,
      onSuccess: (_) => toast.success('Profile updated successfully!'),
      onFailure: (error) => toast.error(error?.data?.message || 'Update failed'),
      setData: () => {
        result = { success: true }
        loadUser();
      },
      setError: (error) => result = { success: false, error: error }
    })
    return result;
  };

  const changePassword = async (current_password, new_password) => {
    let result = {}
    await putUserPasswordRequest({
      body: { current_password, new_password },
      onSuccess: (_) => toast.success('Password changed successfully!'),
      onFailure: (error) => toast.error(error?.data?.message || 'Password change failed'),
      setData: () => result = { success: true },
      setError: (error) => result = { success: false, error: error }
    });
    return result;
  }




  const value = {
    user,
    setUser,

    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role == "admin",
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;