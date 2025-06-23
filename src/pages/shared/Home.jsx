import React from 'react'

import { Link, Navigate } from 'react-router-dom';
import { useConfigs } from '../../hooks';
import { createGetRequest } from '../../services/request';
import { useAuth } from '../../contexts/AuthContext';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const About = () => {
  return (
    <section className="about-section">
      <div className="about-container">
        <h2 className="about-title">About Rentora</h2>
        <div className="about-content">
          <div></div>
          <div className="about-text">
            <p className="about-paragraph">
              Rentora is revolutionizing the way people experience ecommerce by connecting store owners with customers through our unique rental marketplace.
            </p>
            <p className="about-paragraph">
              Founded in 2023, our platform empowers entrepreneurs to launch their online stores quickly while giving customers access to diverse shopping experiences.
            </p>
            <div className="about-stats">
              <div className="stat-item">
                <span className="stat-number">500+</span>
                <span className="stat-label">Active Stores</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">10K+</span>
                <span className="stat-label">Happy Customers</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">50+</span>
                <span className="stat-label">Cities</span>
              </div>
            </div>
          </div>
          <div className="about-image">
            {/* <img src="/assets/images/about-illustration.png" alt="Rentora marketplace" /> */}
          </div>
        </div>
      </div>
    </section>
  );
};


const Contact = () => {
  return (
    <section className="contact-section">
      <div className="contact-container">
        <h2 className="contact-title">Get In Touch</h2>
        <div className="contact-content">
          <div className="contact-info">
            <div className="info-item">
              <div className="info-icon">✉️</div>
              <div>
                <h3 className="info-title">Email</h3>
                <p className="info-text">support@rentora.com</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">📞</div>
              <div>
                <h3 className="info-title">Phone</h3>
                <p className="info-text">+1 (555) 123-4567</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">📍</div>
              <div>
                <h3 className="info-title">Headquarters</h3>
                <p className="info-text">123 Business Ave, Tech City</p>
              </div>
            </div>
          </div>
          <form className="contact-form">
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input type="text" id="name" placeholder="Your name" />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" placeholder="your@email.com" />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea id="message" rows="5" placeholder="Your message"></textarea>
            </div>
            <button type="submit" className="submit-btn">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};


export function Home() {
  const { configs } = useConfigs()
  const { currentUser } = useAuth();

  const navigate = useNavigate();

  useEffect(() => {
    // Redirect based on role
    if (currentUser?.role === 'admin') {
      navigate('/admin');
    } else if (currentUser?.role === 'owner') {
      Navigate('/owner/store');
    }
  }, [])

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Rent or Open Your Online Store</h1>
          <p className="hero-subtitle">
            Join our platform to discover amazing stores or start your own business today
          </p>
          <div className="hero-actions">
            <Link to="/stores" className="hero-btn primary">
              Browse Stores
            </Link>
            <Link to="/map" className="hero-btn primary">
              View On Map
            </Link>
            <Link to="/signup?role=owner" className="hero-btn secondary">
              Become a Seller
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <h2 className="features-title">Why Choose {configs?.app?.name}?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🛍️</div>
            <h3 className="feature-title">For Customers</h3>
            <p className="feature-text">
              Discover unique products from local stores with easy search and map navigation.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🏪</div>
            <h3 className="feature-title">For Store Owners</h3>
            <p className="feature-text">
              Get your own customizable online store with inventory management and analytics.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📍</div>
            <h3 className="feature-title">Location Based</h3>
            <p className="feature-text">
              Find stores near you or target customers in specific locations.
            </p>
          </div>
        </div>
      </section>
      <About />
      <Contact />
    </div>
  );
}
