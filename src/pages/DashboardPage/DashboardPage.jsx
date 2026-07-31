import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FaStore, FaPlus, FaComments, FaChartLine,
  FaEye, FaStar, FaBuilding
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { getMyStoresRequest } from '../../services/requests/stores';
import { formatRating } from '../../utils/helpers';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalStores: 0,
    totalViews: 0,
    totalReviews: 0,
    avgRating: 0
  });

  useEffect(() => {
    fetchUserStores();
  }, []);

  const fetchUserStores = async () => {
    getMyStoresRequest({
      setIsLoading: setLoading,
      onSuccess: (data) => {
        const userStores = data.stores || [];
        setStores(userStores);

        const totalViews = userStores.reduce((sum, store) => sum + (store.view_count || 0), 0);
        const totalReviews = userStores.reduce((sum, store) => sum + (store.rating_count || 0), 0);
        const avgRating = userStores.reduce((sum, store) => sum + parseFloat(store.rating_avg || 0), 0) / (userStores.length || 1);

        setStats({
          totalStores: userStores.length,
          totalViews,
          totalReviews,
          avgRating: formatRating(avgRating)
        });
      },
      onFailure: (error) => {
        console.error('Failed to fetch stores:', error);
      }
    })
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard">
      <div className="dashboard-welcome">
        <h1 className="dashboard-welcome-title">Welcome back, {user?.full_name}! 👋</h1>
        <p className="dashboard-welcome-subtitle">Manage your stores and grow your business</p>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">Total Stores</span>
            <span className="dashboard-stat-value">{stats.totalStores}</span>
          </div>
          <div className="dashboard-stat-icon dashboard-stat-icon-blue">
            <FaBuilding />
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">Total Views</span>
            <span className="dashboard-stat-value">{stats.totalViews}</span>
          </div>
          <div className="dashboard-stat-icon dashboard-stat-icon-green">
            <FaEye />
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">Total Reviews</span>
            <span className="dashboard-stat-value">{stats.totalReviews}</span>
          </div>
          <div className="dashboard-stat-icon dashboard-stat-icon-yellow">
            <FaStar />
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">Average Rating</span>
            <span className="dashboard-stat-value">{stats.avgRating}</span>
          </div>
          <div className="dashboard-stat-icon dashboard-stat-icon-purple">
            <FaStar />
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/create-store" className="dashboard-action-card">
          <div className="dashboard-action-icon dashboard-action-icon-blue">
            <FaPlus />
          </div>
          <div className="dashboard-action-text">
            <span className="dashboard-action-title">Create New Store</span>
            <span className="dashboard-action-subtitle">Add a new store to your portfolio</span>
          </div>
        </Link>

        <Link to="/chat" className="dashboard-action-card">
          <div className="dashboard-action-icon dashboard-action-icon-green">
            <FaComments />
          </div>
          <div className="dashboard-action-text">
            <span className="dashboard-action-title">Messages</span>
            <span className="dashboard-action-subtitle">Check your customer messages</span>
          </div>
        </Link>

        <Link to="/analytics" className="dashboard-action-card">
          <div className="dashboard-action-icon dashboard-action-icon-purple">
            <FaChartLine />
          </div>
          <div className="dashboard-action-text">
            <span className="dashboard-action-title">Analytics</span>
            <span className="dashboard-action-subtitle">View store performance</span>
          </div>
        </Link>
      </div>

      <div className="dashboard-stores-section">
        <div className="dashboard-stores-header">
          <h2 className="dashboard-stores-title">My Stores</h2>
          {stores.length === 0 && (
            <Link to="/create-store" className="btn btn-primary">
              Create First Store
            </Link>
          )}
        </div>

        {stores.length > 0 ? (
          <div className="dashboard-stores-grid">
            {stores.map((store) => (
              <div key={store.id} className="dashboard-store-item">
                <div className="dashboard-store-image">
                  {store.primary_image ? (
                    <img src={store.primary_image} alt={store.name} />
                  ) : (
                    <div className="dashboard-store-image-placeholder">
                      <FaStore />
                    </div>
                  )}
                  <div className={`dashboard-store-status ${'dashboard-store-status-' + (store.is_active ? (store.is_approved ? 'active' : 'pending') : 'inactive')}`}>
                    {store.is_active ? (store.is_approved ? 'Active' : 'Pending') : 'Inactive'}
                  </div>
                </div>
                <div className="dashboard-store-content">
                  <h3 className="dashboard-store-name">{store.name}</h3>
                  <p className="dashboard-store-type">{store.store_type}</p>
                  <div className="dashboard-store-meta">
                    <span><FaEye /> {store.view_count || 0}</span>
                    <span><FaStar /> {formatRating(store.rating_avg)} ({store.rating_count || 0})</span>
                  </div>
                  <div className="dashboard-store-actions">
                    <Link to={`/stores/${store.id}`} className="dashboard-store-action dashboard-store-action-view">
                      View
                    </Link>
                    <Link to={`/edit-store/${store.id}`} className="dashboard-store-action dashboard-store-action-edit">
                      Edit
                    </Link>
                    <Link to={`/analytics/${store.id}`} className="dashboard-store-action dashboard-store-action-analytics">
                      Analytics
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="dashboard-stores-empty">
            <div className="dashboard-stores-empty-icon">
              <FaStore />
            </div>
            <p className="dashboard-stores-empty-text">You haven't created any stores yet</p>
            <Link to="/create-store" className="btn btn-primary" style={{ marginTop: 'var(--spacing-4)' }}>
              Create Your First Store
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}