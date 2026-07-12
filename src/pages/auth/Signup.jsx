import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaEnvelope, FaLock, FaUser, FaPhone, FaUserPlus, FaCheck, FaTimes } from 'react-icons/fa';
import { useLanguage } from '../../hooks/useLanguage';

export default function Register({ activeTab, setActiveTab }) {
  const { t } = useLanguage('register');

  const { register } = useAuth();
  const navigate = useNavigate();

  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registerData, setRegisterData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: ''
  });

  // Validation states
  const [passwordErrors, setPasswordErrors] = useState({
    minLength: false,
    hasCapital: false,
    hasNumber: false,
    hasSmall: false,
    hasSpecial: false
  });

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData({ ...registerData, [name]: value });
    setRegisterError('');

    // Clear field-specific errors when typing
    if (name === 'full_name') validateFullName(value);
    if (name === 'email') validateEmail(value);
    if (name === 'phone') validatePhone(value);
    if (name === 'password') {
      validatePassword(value);
    }
    if (name === 'confirm_password') {
      // Check if passwords match when confirm password changes
      if (registerData.password && value !== registerData.password) {
        setRegisterError(t('validation.confirm'));
      } else if (registerData.password && value === registerData.password) {
        setRegisterError('');
      }
    }
  };

  const validateFullName = (name) => {
    if (!name || name.trim().length === 0) {
      setNameError(t('validation.name.required'));
      return false;
    } else if (name.trim().length < 8) {
      setNameError(t('validation.name'));
      return false;
      // } else if (!/^[a-zA-Z\s\-']+$/.test(name.trim())) {
      //   setNameError('Full name can only contain letters, spaces, hyphens, and apostrophes');
      //   return false;
    }
    setNameError('');
    return true;
  };

  const validateEmail = (email) => {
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

  const validatePhone = (phone) => {
    // Basic phone validation - accepts numbers, spaces, +, -, and parentheses
    const phoneRegex = /^[\+\d\s\-\(\)]{7,15}$/;
    if (!phone) {
      setPhoneError(t('validation.phone.required'));
      return false;
    } else if (!phoneRegex.test(phone)) {
      setPhoneError(t('validation.phone'));
      return false;
    }
    setPhoneError('');
    return true;
  };

  const validatePassword = (password) => {
    const errors = {
      minLength: password.length >= 6,
      hasCapital: /[A-Z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSmall: /[a-z]/.test(password),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    setPasswordErrors(errors);

    // Check all conditions
    const isValid = Object.values(errors).every(val => val === true);

    // If password doesn't meet all criteria, show error
    if (password && !isValid) {
      setRegisterError(t('validation.password'));
    } else if (password && isValid) {
      setRegisterError('');
    }

    // Check if confirm password matches when password changes
    if (registerData.confirm_password && password !== registerData.confirm_password) {
      setRegisterError(t('validation.confirm'));
    } else if (registerData.confirm_password && password === registerData.confirm_password) {
      setRegisterError('');
    }

    return isValid;
  };

  const handleNameBlur = (e) => {
    validateFullName(e.target.value);
  };

  const handleEmailBlur = (e) => {
    validateEmail(e.target.value);
  };

  const handlePhoneBlur = (e) => {
    validatePhone(e.target.value);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError('');

    // Validate all fields
    const isNameValid = validateFullName(registerData.full_name);
    const isEmailValid = validateEmail(registerData.email);
    const isPhoneValid = validatePhone(registerData.phone);
    const isPasswordValid = validatePassword(registerData.password);

    if (!isNameValid || !isEmailValid || !isPhoneValid || !isPasswordValid) {
      setRegisterError(t('validation.register'));
      return;
    }

    if (registerData.password !== registerData.confirm_password) {
      setRegisterError(t('validation.confirm'));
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
    <div className={`auth-card-slide ${activeTab === 'register' ? 'auth-card-active' : 'auth-card-inactive'}`}>
      <div className="register-container">
        <div className="register-card">
          <div className="register-header">
            <div className="register-icon">
              <FaUserPlus />
            </div>
            <h2 className="register-title">{t('register')}</h2>
            <p className="register-subtitle">{t('message.register')}</p>
          </div>

          {registerError && (
            <div className="register-error">
              {registerError}
            </div>
          )}

          <form onSubmit={handleRegister} className="register-form">
            <div className="register-form-group">
              <label className="register-form-label">{t('input.name')}</label>
              <div className="register-input-wrapper">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  name="full_name"
                  value={registerData.full_name}
                  onChange={handleRegisterChange}
                  onBlur={handleNameBlur}
                  className={`register-input ${nameError ? 'input-error' : ''}`}
                  placeholder={t('input.name.placeholder')}
                  // required
                  disabled={registerLoading}
                />
              </div>
              <ValidationMessage
                registerData={registerData.full_name}
                isValid={!nameError}
                inValidMessage={nameError}
                validMessage={t('validation.name.valid')}
              />
            </div>

            <div className="register-form-group">
              <label className="register-form-label">{t('input.email')}</label>
              <div className="register-input-wrapper">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  name="email"
                  value={registerData.email}
                  onChange={handleRegisterChange}
                  onBlur={handleEmailBlur}
                  className={`register-input ${emailError ? 'input-error' : ''}`}
                  placeholder={t('input.email.placeholder')}
                  // required
                  disabled={registerLoading}
                />
              </div>
              <ValidationMessage
                registerData={registerData.email}
                isValid={!emailError}
                inValidMessage={emailError}
                validMessage={t('validation.email.valid')}
              />
            </div>

            <div className="register-form-group">
              <label className="register-form-label">{t('input.phone')}</label>
              <div className="register-input-wrapper">
                <FaPhone className="input-icon" />
                <input
                  type="tel"
                  name="phone"
                  value={registerData.phone}
                  onChange={handleRegisterChange}
                  onBlur={handlePhoneBlur}
                  className={`register-input ${phoneError ? 'input-error' : ''}`}
                  placeholder={t('input.phone.placeholder')}
                  // required
                  disabled={registerLoading}
                />
              </div>
              <ValidationMessage
                registerData={registerData.phone}
                isValid={!phoneError}
                inValidMessage={phoneError}
                validMessage={t('validation.phone.valid')}
              />
            </div>

            <div className="register-form-group">
              <label className="register-form-label">{t('input.password')}</label>
              <div className="register-input-wrapper">
                <FaLock className="input-icon" />
                <input
                  type="password"
                  name="password"
                  value={registerData.password}
                  onChange={handleRegisterChange}
                  className={`register-input ${!Object.values(passwordErrors).every(val => val === true) ? 'input-error' : ''}`}
                  placeholder={t('input.password.placeholder')}
                  // required
                  disabled={registerLoading}
                />
              </div>
              {/* Password Requirements */}
              {registerData.password && (
                <div className="password-requirements">
                  <ValidationMessage
                    registerData={registerData.password}
                    isValid={passwordErrors.minLength}
                    inValidMessage={t('validation.password.length')}
                    validMessage={t('validation.password.length')}
                  />
                  <ValidationMessage
                    registerData={registerData.password}
                    isValid={passwordErrors.hasCapital}
                    inValidMessage={t('validation.password.capital')}
                    validMessage={t('validation.password.capital')}
                  />
                  <ValidationMessage
                    registerData={registerData.password}
                    isValid={passwordErrors.hasSmall}
                    inValidMessage={t('validation.password.small')}
                    validMessage={t('validation.password.small')}
                  />
                  <ValidationMessage
                    registerData={registerData.password}
                    isValid={passwordErrors.hasNumber}
                    inValidMessage={t('validation.password.number')}
                    validMessage={t('validation.password.number')}
                  />
                  <ValidationMessage
                    registerData={registerData.password}
                    isValid={passwordErrors.hasSpecial}
                    inValidMessage={t('validation.password.special')}
                    validMessage={t('validation.password.special')}
                  />
                </div>
              )}
            </div>

            <div className="register-form-group">
              <label className="register-form-label">{t('input.password.confirm')}</label>
              <div className="register-input-wrapper">
                <FaLock className="input-icon" />
                <input
                  type="password"
                  name="confirm_password"
                  value={registerData.confirm_password}
                  onChange={handleRegisterChange}
                  className={`register-input ${registerData.password !== registerData.confirm_password ? 'input-error' : ''}`}
                  placeholder={t('input.password.confirm.placeholder')}
                  // required
                  disabled={registerLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={registerLoading}
              className="register-submit-btn"
            >
              {registerLoading ? t('input.register.loading') : t('input.register')}
            </button>
          </form>

          <div className="register-footer">
            <p>
              {t('message.login')} {' '}
              <button
                onClick={() => setActiveTab('login')}
                className="auth-link-btn"
              >
                {t('input.login')}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to render validation status icon
const renderValidationIcon = (isValid) => {
  return isValid ?
    <FaCheck className="validation-icon valid" /> :
    <FaTimes className="validation-icon invalid" />;
};

const ValidationMessage = ({
  registerData,
  isValid,
  inValidMessage,
  validMessage
}) => {
  return <>
    {
      registerData &&
      <div className="requirement-item">
        {renderValidationIcon(isValid)}
        {isValid ? (
          <span className="input-success-message"> {validMessage} </span>
        ) : (
          <span className="input-error-message"> {inValidMessage} </span>
        )}
      </div>
    }
  </>
}