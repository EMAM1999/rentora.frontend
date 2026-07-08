import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  FaEnvelope,
  FaLock,
  FaSignInAlt,
  FaUser,
  FaPhone,
  FaUserPlus
} from 'react-icons/fa';

export default function AuthPage({ tab = "login" }) {
  const [activeTab, setActiveTab] = useState(tab); // 'login' or 'register'
  const { login, register, currentUser } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    setActiveTab(tab);
  }, [tab]);
  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  // Login state
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [registerData, setRegisterData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: ''
  });
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');

  // Handle login input changes
  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  // Handle register input changes
  const handleRegisterChange = (e) => {
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });
    setRegisterError('');
  };

  // Handle login submit
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);

    const result = await login(loginData.email, loginData.password);
    if (result.success) {
      navigate('/dashboard');
    }
    setLoginLoading(false);
  };

  // Handle register submit
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError('');

    if (registerData.password !== registerData.confirm_password) {
      setRegisterError('Passwords do not match');
      return;
    }

    if (registerData.password.length < 6) {
      setRegisterError('Password must be at least 6 characters');
      return;
    }

    setRegisterLoading(true);
    const { confirm_password, ...userData } = registerData;
    const result = await register(userData);

    if (result.success) {
      navigate('/dashboard');
    }
    setRegisterLoading(false);
  };

  return (
    <div className={`auth-page ${activeTab === 'login' ? 'auth-page-login' : 'auth-page-register'}`}>
      {/* <div className="auth-container"> */}
      {/* <div className="auth-card"> */}
      {/* Tab Switcher */}
      {/* <div className="auth-tabs">
            <button
              className={`auth-tab ${activeTab === 'login' ? 'auth-tab-active' : ''}`}
              onClick={() => setActiveTab('login')}
            >
              <FaSignInAlt /> Login
            </button>
            <button
              className={`auth-tab ${activeTab === 'register' ? 'auth-tab-active' : ''}`}
              onClick={() => setActiveTab('register')}
            >
              <FaUserPlus /> Register
            </button>
          </div> */}

      {/* Cards Container with Transition */}
      {/* <div className="auth-cards-container"> */}
      {/* Login Card */}
      <div className={`auth-card-slide ${activeTab === 'login' ? 'auth-card-active' : 'auth-card-inactive'}`}>
        <div className="login-container">
          <div className="login-card">
            <div className="login-header">
              <div className="login-icon">
                <FaSignInAlt />
              </div>
              <h2 className="login-title">Welcome Back</h2>
              <p className="login-subtitle">Login to your Rentora account</p>
            </div>

            <form onSubmit={handleLogin} className="login-form">
              <div className="login-form-group">
                <label className="login-form-label">Email Address</label>
                <div className="login-input-wrapper">
                  <FaEnvelope className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    className="login-input"
                    placeholder="your@email.com"
                    required
                    disabled={loginLoading}
                  />
                </div>
              </div>

              <div className="login-form-group">
                <label className="login-form-label">Password</label>
                <div className="login-input-wrapper">
                  <FaLock className="input-icon" />
                  <input
                    type="password"
                    name="password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    className="login-input"
                    placeholder="Enter your password"
                    required
                    disabled={loginLoading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="login-submit-btn"
              >
                {loginLoading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="login-footer">
              <p>
                Don't have an account?{' '}
                <button
                  onClick={() => setActiveTab('register')}
                  className="auth-link-btn"
                >
                  Register here
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Register Card */}
      <div className={`auth-card-slide ${activeTab === 'register' ? 'auth-card-active' : 'auth-card-inactive'}`}>
        <div className="register-container">
          <div className="register-card">
            <div className="register-header">
              <div className="register-icon">
                <FaUserPlus />
              </div>
              <h2 className="register-title">Create Account</h2>
              <p className="register-subtitle">Join Rentora today</p>
            </div>

            {registerError && (
              <div className="register-error">
                {registerError}
              </div>
            )}

            <form onSubmit={handleRegister} className="register-form">
              <div className="register-form-group">
                <label className="register-form-label">Full Name</label>
                <div className="register-input-wrapper">
                  <FaUser className="input-icon" />
                  <input
                    type="text"
                    name="full_name"
                    value={registerData.full_name}
                    onChange={handleRegisterChange}
                    className="register-input"
                    placeholder="John Doe"
                    required
                    disabled={registerLoading}
                  />
                </div>
              </div>

              <div className="register-form-group">
                <label className="register-form-label">Email Address</label>
                <div className="register-input-wrapper">
                  <FaEnvelope className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    value={registerData.email}
                    onChange={handleRegisterChange}
                    className="register-input"
                    placeholder="your@email.com"
                    required
                    disabled={registerLoading}
                  />
                </div>
              </div>

              <div className="register-form-group">
                <label className="register-form-label">Phone Number</label>
                <div className="register-input-wrapper">
                  <FaPhone className="input-icon" />
                  <input
                    type="tel"
                    name="phone"
                    value={registerData.phone}
                    onChange={handleRegisterChange}
                    className="register-input"
                    placeholder="+1234567890"
                    required
                    disabled={registerLoading}
                  />
                </div>
              </div>

              <div className="register-form-group">
                <label className="register-form-label">Password</label>
                <div className="register-input-wrapper">
                  <FaLock className="input-icon" />
                  <input
                    type="password"
                    name="password"
                    value={registerData.password}
                    onChange={handleRegisterChange}
                    className="register-input"
                    placeholder="Min 6 characters"
                    required
                    disabled={registerLoading}
                  />
                </div>
              </div>

              <div className="register-form-group">
                <label className="register-form-label">Confirm Password</label>
                <div className="register-input-wrapper">
                  <FaLock className="input-icon" />
                  <input
                    type="password"
                    name="confirm_password"
                    value={registerData.confirm_password}
                    onChange={handleRegisterChange}
                    className="register-input"
                    placeholder="Confirm your password"
                    required
                    disabled={registerLoading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={registerLoading}
                className="register-submit-btn"
              >
                {registerLoading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <div className="register-footer">
              <p>
                Already have an account?{' '}
                <button
                  onClick={() => setActiveTab('login')}
                  className="auth-link-btn"
                >
                  Login here
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    // </div> 
    //  </div> 
    // </div>
  );
}