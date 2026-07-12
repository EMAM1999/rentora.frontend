import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaEnvelope, FaLock, FaSignInAlt } from 'react-icons/fa';
import { useLanguage } from '../../hooks/useLanguage';

export default function Login({ activeTab, setActiveTab }) {
    const { t } = useLanguage('login');

    const { login } = useAuth();
    const navigate = useNavigate();

    const [loginData, setLoginData] = useState({
        email: '',
        password: ''
    });
    const [loginLoading, setLoginLoading] = useState(false);
    const [emailError, setEmailError] = useState('');

    const handleLoginChange = (e) => {
        setLoginData({ ...loginData, [e.target.name]: e.target.value });
        if (e.target.name === 'email') {
            setEmailError('');
        }
    };

    const validateEmail = (email) => {
        // Basic email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            setEmailError(t('validation.email.required'));
            return false;
        } else if (!emailRegex.test(email)) {
            setEmailError(t('validation.email'));
            return false;
        }
        setEmailError('');
        return true;
    };

    const handleEmailBlur = (e) => {
        const email = e.target.value;
        validateEmail(email);
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        // Validate email before submitting
        if (!validateEmail(loginData.email)) {
            return;
        }

        setLoginLoading(true);

        const result = await login(loginData.email, loginData.password);
        if (result.success) {
            navigate('/dashboard');
        }
        setLoginLoading(false);
    };

    return (
        <div className={`auth-card-slide ${activeTab === 'login' ? 'auth-card-active' : 'auth-card-inactive'}`}>
            <div className="login-container">
                <div className="login-card">
                    <div className="login-header">
                        <div className="login-icon">
                            <FaSignInAlt />
                        </div>
                        <h2 className="login-title">{t('welcome')}</h2>
                        <p className="login-subtitle">{t('welcome.login')}</p>
                    </div>

                    <form onSubmit={handleLogin} className="login-form">
                        <div className="login-form-group">
                            <label className="login-form-label">{t('input.email')}</label>
                            <div className="login-input-wrapper">
                                <FaEnvelope className="input-icon" />
                                <input
                                    type="email"
                                    name="email"
                                    value={loginData.email}
                                    onChange={handleLoginChange}
                                    onBlur={handleEmailBlur}
                                    className={`login-input ${emailError ? 'input-error' : ''}`}
                                    placeholder={t('input.email.placeholder')}
                                    required
                                    disabled={loginLoading}
                                />
                            </div>
                            {emailError && (
                                <div className="input-error-message">{emailError}</div>
                            )}
                        </div>

                        <div className="login-form-group">
                            <label className="login-form-label">{t('input.password')}</label>
                            <div className="login-input-wrapper">
                                <FaLock className="input-icon" />
                                <input
                                    type="password"
                                    name="password"
                                    value={loginData.password}
                                    onChange={handleLoginChange}
                                    className="login-input"
                                    placeholder={t('input.password.placeholder')}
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
                            {loginLoading ? t('input.login.loading') : t('input.login')}
                        </button>
                    </form>

                    <div className="login-footer">
                        <p>
                            {t('message.register')}{' '}
                            <button
                                onClick={() => setActiveTab('register')}
                                className="auth-link-btn"
                            >
                                {t('input.register')}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}