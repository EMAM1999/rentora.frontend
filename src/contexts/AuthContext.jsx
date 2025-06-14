import React from 'react'

import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPostRequest } from "../services/request"

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) setCurrentUser(user);
    setLoading(false);
  }, []);

  const signup = async ({ name, email, password, rule }, setLoading = () => { }, setError = () => { }) => {
    createPostRequest({ endPoint: "/auth/signup" })({
      body: { username: name, email, password, rule },

      onSuccess: (data) => {
        if (!data) {
          setError('Registration failed');
        } else {
          navigate('/login');
        }
      },
      onFailure: (err) => setError(err),
      setIsLoading: setLoading,
    })
  };
  const login = async ({ email, password }, setLoading = () => { }, setError = () => { }) => {
    createPostRequest({ endPoint: "/auth/login" })({
      body: { email, password },

      onSuccess: (data) => {
        console.log(data)
        if (!data) {
          setError('Invalid email or password');
        } else {
          localStorage.setItem('user', JSON.stringify(data.user));
          localStorage.setItem('token', data.token);
          setCurrentUser(data.user);
          // Redirect based on role
          if (data.user.role === 'admin') {
            navigate('/admin');
          } else if (data.user.role === 'owner') {
            navigate('/owner/store');
          } else {
            navigate('/');
          }
        }
      },
      onFailure: () => setError('Invalid email or password'),
      setIsLoading: setLoading,
    })
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setCurrentUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, signup, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);