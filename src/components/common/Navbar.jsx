import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaMap, FaServer, FaServicestack } from 'react-icons/fa';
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
  FaTimes,
  FaChevronDown,
  FaPlus
} from 'react-icons/fa';
import logo from '../../assets/images/logo2.png';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
    setOpenDropdown(null);
  };

  const isActive = (path) => location.pathname === path;

  const toggleDropdown = (dropdown) => {
    setOpenDropdown(openDropdown === dropdown ? null : dropdown);
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.dropdown-container')) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={() => setIsMenuOpen(false)}>
          <img width={50} src={logo} alt="Logo" />
          <span>Rentora</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="navbar-desktop">
          <Link to="/map" className={`navbar-link ${isActive('/map') ? 'navbar-link-active' : ''}`}>
            <FaMap /> Browse Map
          </Link>
          <Link to="/stores" className={`navbar-link ${isActive('/stores') ? 'navbar-link-active' : ''}`}>
            <FaStore /> Browse Stores
          </Link>
        </div>

        <div className="navbar-desktop">
          {/* Services Dropdown Group */}
          {isAuthenticated && (
            <div className="dropdown-container">
              <button
                className={`navbar-link navbar-dropdown-btn ${openDropdown === 'services' ? 'navbar-link-active' : ''}`}
                onClick={() => toggleDropdown('services')}
              >
                <FaServicestack /> Services <FaChevronDown className="dropdown-icon" />
              </button>
              {openDropdown === 'services' && (
                <div className="navbar-dropdown-menu">
                  <Link to="/chat" className={`navbar-dropdown-item ${isActive('/chat') ? 'active' : ''}`} onClick={() => setOpenDropdown(null)}>
                    <FaComments /> Chat
                  </Link>
                  <Link to="/analytics" className={`navbar-dropdown-item ${isActive('/analytics') ? 'active' : ''}`} onClick={() => setOpenDropdown(null)}>
                    <FaChartLine /> Analytics
                  </Link>
                  <Link to="/services" className="navbar-dropdown-item navbar-dropdown-item-highlight" onClick={() => setOpenDropdown(null)}>
                    <FaPlus /> New Service
                  </Link>
                </div>
              )}
            </div>
          )}

          {isAuthenticated ? (
            <div className="navbar-user-section">

              {/* Profile & Logout Dropdown */}
              <div className="dropdown-container">
                <button
                  className="navbar-user navbar-dropdown-btn"
                  onClick={() => toggleDropdown('profile')}
                >
                  <div className="navbar-avatar">
                    {user?.full_name?.charAt(0) || 'U'}
                  </div>
                  <span className="navbar-username">{user?.full_name}</span>
                  <FaChevronDown className="dropdown-icon" />
                </button>
                {openDropdown === 'profile' && (
                  <div className="navbar-dropdown-menu navbar-dropdown-menu-right">
                    <Link to="/dashboard" className={`navbar-dropdown-item ${isActive('/dashboard') ? 'navbar-link-active' : ''}`}
                      onClick={() => setOpenDropdown(null)}>
                      <FaTachometerAlt /> Dashboard
                    </Link>
                    <Link to="/profile" className="navbar-dropdown-item" onClick={() => setOpenDropdown(null)}>
                      <FaUser /> Profile
                    </Link>
                    <hr className="navbar-dropdown-divider" />
                    <button onClick={handleLogout} className="navbar-dropdown-item navbar-dropdown-item-danger">
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                )}
              </div>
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

          {isAuthenticated ? (
            <>
              <Link to="/services" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaStore /> Services
              </Link>
              <Link to="/chat" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaComments /> Chat
              </Link>
              <Link to="/analytics" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaChartLine /> Analytics
              </Link>
              <Link to="/create-store" className="navbar-mobile-item navbar-mobile-item-highlight" onClick={() => setIsMenuOpen(false)}>
                <FaPlus /> New Service
              </Link>
              <Link to="/dashboard" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaTachometerAlt /> Dashboard
              </Link>
              <hr className="navbar-mobile-divider" />
              <Link to="/profile" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                <FaUser /> Profile
              </Link>
              <button onClick={handleLogout} className="navbar-mobile-logout">
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/services" className="navbar-mobile-item" onClick={() => setIsMenuOpen(false)}>
                Services
              </Link>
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