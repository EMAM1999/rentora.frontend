import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useMatch } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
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
  FaServicestack,
  FaPlus,
  FaMap
} from 'react-icons/fa';
import logo from '../../assets/images/logo2.png';
import useModules from '../../hooks/useModules';
import StoreSelector from './StoreSelector';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { modules } = useModules();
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
    <>
      <nav className="navbar">
        <div className="container navbar-container">
          {/* Logo */}
          <Link to="/" className="navbar-logo" onClick={() => setIsMenuOpen(false)}>
            <img width={50} src={logo} alt="Logo" />
            <span>Rentora</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="navbar-desktop">
            <MapLink classNames="navbar-link" />
            <StoresLink classNames="navbar-link" />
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
                    <ChatLink classNames="navbar-dropdown-item" />
                    <AnalyticsLink classNames="navbar-dropdown-item" />
                    <ServicesLink classNames="navbar-dropdown-item" />
                  </div>
                )}
              </div>
            )}

            {isAuthenticated ? (
              <div className="navbar-user-section">
                <ModulesMenu />

                <StoreSelector />
                <div className="dropdown-container">
                  <button
                    className="navbar-user navbar-dropdown-btn"
                    onClick={() => toggleDropdown('profile')}
                  >
                    <div className="navbar-avatar">
                      {
                        user.profile_image ?
                          <img src={user.profile_image} />
                          :
                          user?.full_name?.charAt(0) || 'U'
                      }
                    </div>
                    <span className="navbar-username">{user?.full_name}</span>
                    <FaChevronDown className="dropdown-icon" />
                  </button>
                  {openDropdown === 'profile' && (
                    <div className="navbar-dropdown-menu navbar-dropdown-menu-center">
                      {isAdmin &&
                        <AdminDashboardLink classNames="navbar-dropdown-item" onClick={() => setIsMenuOpen(false)} />
                      }
                      <DashboardLink classNames="navbar-dropdown-item" onClick={() => setOpenDropdown(null)} />
                      <ProfileLink classNames="navbar-dropdown-item" onClick={() => setOpenDropdown(null)} />
                      <Seperator />
                      <LogoutLink onClick={handleLogout} classNames="navbar-dropdown-item navbar-dropdown-item-danger" />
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
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu - Floating Overlay */}
      <div className={`navbar-mobile-overlay ${isMenuOpen ? 'navbar-mobile-overlay-open' : ''}`} onClick={() => setIsMenuOpen(false)} />

      <div className={`navbar-mobile-menu ${isMenuOpen ? 'navbar-mobile-menu-open' : ''}`}>
        <div className="navbar-mobile-content">
          {isAdmin &&
            <AdminDashboardLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
          }
          {isAuthenticated &&
            <>
              <StoreSelector />
              <DashboardLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
              <ProfileLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
              <Seperator />
            </>
          }

          <MapLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
          <StoresLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
          <Seperator />
          {isAuthenticated ? (
            <>
              <ChatLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
              <AnalyticsLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
              <ServicesLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
              <ModulesMenu variant="mobile" onNavigate={() => setIsMenuOpen(false)} />
              <Seperator />
              <LogoutLink classNames="navbar-mobile-logout" onClick={handleLogout} />
            </>
          ) : (
            <>
              <LoginLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
              <RegisterLink classNames="navbar-mobile-item" onClick={() => setIsMenuOpen(false)} />
            </>
          )}

        </div>
      </div >
    </>
  );
}


const isActive = (path) => {
  const match = useMatch(path);
  return !!match;
};


const Seperator = () => <hr className="navbar-dropdown-divider" />

const MapLink = ({ classNames, onClick }) => {
  return <>
    <Link to="/map"
      className={`${classNames} ${isActive('/map') ? 'navbar-link-active' : ''}`}
      onClick={onClick}>
      <FaMap /> Browse Map
    </Link>
  </>
}
const StoresLink = ({ classNames, onClick }) => {
  return <>
    <Link to="/stores"
      className={`${classNames} ${isActive('/stores') ? 'navbar-link-active' : ''}`}
      onClick={onClick}>
      <FaStore /> Browse Stores
    </Link>
  </>
}

const ServicesLink = ({ classNames, onClick }) => {
  return <>
    <Link to="/services"
      className={`${classNames} ${isActive('/services') ? 'navbar-link-active' : ''}`}
      onClick={onClick}>
      <FaPlus /> New Service
    </Link>
  </>
}
const ModulesMenu = ({ variant = 'desktop', onNavigate }) => {
  const [open, setOpen] = React.useState(false);
  const { modules } = useModules();

  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onClick = (e) => {
      if (!e.target.closest('.dropdown-container')) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, [open]);

  if (!modules.length) return null;

  // Mobile: render as a flat list of links (drawer is already scrollable)
  if (variant === 'mobile') {
    return (
      <div className="navbar-mobile-group">
        <div className="navbar-mobile-group-label">
          <FaServicestack /> Modules
        </div>
        {modules.map((mod) => (
          <Link
            key={mod.id}
            to={mod.route}
            className="navbar-mobile-item"
            onClick={() => { setOpen(false); onNavigate?.(); }}
          >
            {mod.label}
          </Link>
        ))}
      </div>
    );
  }

  // Desktop: dropdown
  return (
    <div className="dropdown-container">
      <button
        type="button"
        className={`navbar-link navbar-dropdown-btn ${open ? 'navbar-link-active' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <FaServicestack /> Modules <FaChevronDown className="dropdown-icon" />
      </button>
      {open && (
        <div className="navbar-dropdown-menu navbar-dropdown-menu-center open">
          {modules.map((mod) => (
            <Link
              key={mod.id}
              to={mod.route}
              className="navbar-dropdown-item"
              onClick={() => setOpen(false)}
            >
              {mod.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

const ChatLink = ({ classNames, onClick }) => {
  return <>
    <Link to="/chat"
      className={`${classNames} ${isActive('/chat') ? 'navbar-link-active' : ''}`}
      onClick={onClick}>
      <FaComments /> Chat
    </Link>
  </>
}

const AnalyticsLink = ({ classNames, onClick }) => {
  return <>
    <Link to="/analytics"
      className={`${classNames} ${isActive('/analytics') ? 'navbar-link-active' : ''}`}
      onClick={onClick}>
      <FaChartLine /> Analytics
    </Link>
  </>
}
const AdminDashboardLink = ({ classNames, onClick }) => {
  return <>
    <Link to="/admin"
      className={`${classNames} ${isActive('/admin') ? 'navbar-link-active' : ''}`}
      onClick={onClick}>
      <FaUser /> Admin Dashboard
    </Link>
  </>
}
const DashboardLink = ({ classNames, onClick }) => {
  return <>
    <Link to="/dashboard"
      className={`${classNames} ${isActive('/dashboard') ? 'navbar-link-active' : ''}`}
      onClick={onClick}>
      <FaTachometerAlt /> Dashboard
    </Link>
  </>
}

const ProfileLink = ({ classNames, onClick }) => {
  return <>
    <Link to="/profile"
      className={`${classNames} ${isActive('/profile') ? 'navbar-link-active' : ''}`}
      onClick={onClick}>
      <FaUser /> Profile
    </Link>
  </>
}
const LogoutLink = ({ classNames, onClick }) => {
  return <>
    <button
      className={`${classNames}`}
      onClick={onClick}>
      <FaSignOutAlt /> Logout
    </button>
  </>
}


const LoginLink = ({ classNames, onClick }) =>
  <Link to="/login"
    className={`${classNames} ${isActive('/login') ? 'navbar-link-active' : ''}`}
    onClick={onClick}>
    <FaSignInAlt /> Login
  </Link>

const RegisterLink = ({ classNames, onClick }) =>
  <Link to="/register"
    className={`${classNames} ${isActive('/register') ? 'navbar-link-active' : ''}`}
    onClick={onClick}>
    <FaUserPlus /> Register
  </Link>

