import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaStore, FaUsers, FaChartLine, FaComments, FaArrowRight } from 'react-icons/fa';
import StoreCard from '../../components/common/StoreCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Announcements from '../../components/common/Announcements';
import { getApprovedStoresRequest } from '../../services/requests/stores';

export default function HomePage() {
  const [featuredStores, setFeaturedStores] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      getApprovedStoresRequest({
        params: {
          "limit": 10,
          "sort": "rating"
        },
        setIsLoading: setLoading,
        onSuccess: (data) => {
          setFeaturedStores(data.stores || []);
        }
      });
    } catch (error) {
      console.error('Failed to fetch stores:', error);
    } finally {
      // setLoading(false);
    }
  }, []);


  return (
    <div className="home-page">

      {/* Featured Announcements - Large banner style */}
      <Announcements
        featured={true}
        showControls={true}
        showDismiss={true}
        className="featured"
      />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container text-center">
          <h1 className="hero-title">
            Discover Amazing Services
          </h1>
          <p className="hero-subtitle">
            Find the best stores and services in your area. Browse, connect, and grow your business.
          </p>
          <div className="hero-buttons">
            <Link to="/stores" className="hero-btn-primary">
              Browse Stores <FaArrowRight />
            </Link>
            <Link to="/register" className="hero-btn-secondary">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="features-title">Why Choose Rentora?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon feature-icon-blue">
                <FaStore />
              </div>
              <h3 className="feature-title">Find Stores</h3>
              <p className="feature-description">Discover thousands of stores and services in your area.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon feature-icon-green">
                <FaUsers />
              </div>
              <h3 className="feature-title">Connect & Chat</h3>
              <p className="feature-description">Connect with store owners and get instant responses.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon feature-icon-purple">
                <FaChartLine />
              </div>
              <h3 className="feature-title">Grow Your Business</h3>
              <p className="feature-description">Get insights and analytics to grow your store.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon feature-icon-orange">
                <FaComments />
              </div>
              <h3 className="feature-title">Customer Engagement</h3>
              <p className="feature-description">Engage with customers through our chat system.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2 className="cta-title">Ready to Start?</h2>
          <p className="cta-description">
            Join thousands of businesses already using Rentora to grow their online presence.
          </p>
          <Link to="/register" className="btn btn-primary" style={{ padding: 'var(--spacing-3) var(--spacing-8)' }}>
            Create Your Store Now
          </Link>
        </div>
      </section>

      {/* Featured Stores Section */}
      <section className="featured-stores">
        <div className="container">
          <div className="featured-header">
            <h2 className="featured-title">Featured Stores</h2>
            <Link to="/stores" className="featured-view-all">
              View All <FaArrowRight />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : featuredStores.length > 0 ? (
            <div className="stores-grid">
              {featuredStores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No stores available yet. Be the first to create one!</p>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}