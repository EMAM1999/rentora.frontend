import React, { useState } from 'react'

import appLogo from '../../assets/images/logo.png'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getHomePath } from '../../utils/paths'
import { useConfigs } from '../../hooks'

export const Navbar = ({ active = true }) => {
  const { configs } = useConfigs()
  const { currentUser, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return !active ? <></> : <>
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo/Brand */}
        <Link to={getHomePath(currentUser)} className="navbar-brand">
          <img src={appLogo} alt={`${configs?.app?.name}`} className="navbar-logo" />
          <span className="navbar-title">{configs?.app?.name}</span>
        </Link>

        {/* Mobile Menu Button (Hamburger) */}
        <button
          className="mobile-menu-button"
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          <span className={`menu-icon ${menuOpen ? 'open' : ''}`}></span>
        </button>

        {/* Navigation Links */}
        <div className={`navbar-links ${menuOpen ? 'active' : ''}`}>
          <Link to="/map" className="navbar-link">
            <span className="link-icon">📍</span>
            <span className="link-text">View Map</span>
          </Link>
          <Link to="/stores" className="navbar-link">
            <span className="link-icon">🛍️</span>
            <span className="link-text">Browse Stores</span>
          </Link>

          {/* Conditional rendering based on auth */}
          {currentUser ?
            <>
              <Link to="/account" className="navbar-btn">My Account</Link>
              <button onClick={logout} className="navbar-btn">Logout</button>
            </>
            :
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/signup" className="navbar-btn">Sign Up</Link>
              <Link to="/signup?role=owner" className="navbar-btn">Become Seller</Link>
            </>
          }
        </div>
      </div>
    </nav>
  </>
}