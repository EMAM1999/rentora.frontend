import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../hooks/useLanguage';
import Login from './Login';
import Register from './Signup';

export default function AuthPage({ tab = "login" }) {
  const [activeTab, setActiveTab] = useState(tab);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setActiveTab(tab);
  }, [tab]);

  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  return (
    <div className={`auth-page ${activeTab === 'login' ? 'auth-page-login' : 'auth-page-register'}`}>
      <Login
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <Register
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
    </div>
  );
}