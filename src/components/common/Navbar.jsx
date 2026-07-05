import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaMap } from 'react-icons/fa';
import {
  FaStore,
  FaUser,
  FaSignOutAlt,
  FaSignInAlt,
  FaUserPlus,
  FaTachometerAlt,
  FaComments,
  FaChartLine,
  FaBars,
  FaTimes
} from 'react-icons/fa';
import logo from '../../assets/images/logo2.png';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={() => setIsMenuOpen(false)}>
          {/* <FaStore className="navbar-logo-icon" /> */}
          <img width={50} src={logo} alt="Logo" />
          <span>Rentora</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="navbar-desktop">
          <Link to="/map" className="navbar-link">
            <FaMap /> Map
          </Link>
          <Link to="/stores" className={`navbar-link ${isActive('/stores') ? 'navbar-link-active' : ''}`}>
            Browse Stores
          </Link>
          <Link to="/services" className={`navbar-link ${isActive('/services') ? 'navbar-link-active' : ''}`}>
            Services
          </Link>

          {isAuthenticated ? (
            <div className="navbar-user-section">
              <Link to="/dashboard" className={`navbar-link ${isActive('/dashboard') ? 'navbar-link-active' : ''}`}>
                <FaTachometerAlt /> Dashboard
              </Link>
              <Link to="/chat" className={`navbar-link ${isActive('/chat') ? 'navbar-link-active' : ''}`}>
                <FaComments /> Chat
              </Link>
              <Link to="/analytics" className={`navbar-link ${isActive('/analytics') ? 'navbar-link-active' : ''}`}>
                <FaChartLine /> Analytics
              </Link>
              <Link to="/profile" className="navbar-user">
                <div className="navbar-avatar">
                  {user?.full_name?.charAt(0) || 'U'}
                </div>
                <span className="navbar-username">{user?.full_name}</span>
              </Link>
              <button onClick={handleLogout} className="navbar-logout-btn">
                <FaSignOutAlt /> Logout
              </button>
            </div>
          ) : (
            <div className="navbar-auth-buttons">
              <Link to="/login" className="navbar-login-btn">
                <FaSignInAlt /> Login
              </Link>
              <Link to="/register" className="navbar-register-btn">
                <FaUserPlus /> Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="navbar-mobile-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className={`navbar-mobile ${isMenuOpen ? 'navbar-mobile-open' : ''}`}>
        <div className="container">
          <Link to="/map" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
            <FaMap /> Map
          </Link>
          <Link to="/stores" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
            Browse Stores
          </Link>
          <Link to="/services" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
            Services
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaTachometerAlt /> Dashboard
              </Link>
              <Link to="/chat" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaComments /> Chat
              </Link>
              <Link to="/analytics" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaChartLine /> Analytics
              </Link>
              <Link to="/profile" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaUser /> Profile
              </Link>
              <hr className="navbar-mobile-divider" />
              <button onClick={handleLogout} className="navbar-mobile-logout">
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaSignInAlt /> Login
              </Link>
              <Link to="/register" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaUserPlus /> Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}