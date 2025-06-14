import React from 'react'

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Sample data - replace with real API calls
  const stats = [
    { title: 'Total Stores', value: 42, change: '+12%', icon: '🏪' },
    { title: 'Active Users', value: 1289, change: '+5%', icon: '👥' },
    { title: 'Revenue', value: '$24,589', change: '+18%', icon: '💰' },
    { title: 'Pending Requests', value: 7, change: '-2%', icon: '⏳' }
  ];

  const recentStores = [
    { id: 1, name: 'Fashion Hub', owner: 'Jane Doe', status: 'active' },
    { id: 2, name: 'Tech World', owner: 'John Smith', status: 'pending' },
    { id: 3, name: 'Book Haven', owner: 'Alice Johnson', status: 'active' }
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
        </div>
        <nav className="sidebar-nav">
          <Link 
            to="/admin" 
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <span className="nav-icon">📊</span>
            Dashboard
          </Link>
          <Link 
            to="/admin/stores" 
            className={`nav-link ${activeTab === 'stores' ? 'active' : ''}`}
            onClick={() => setActiveTab('stores')}
          >
            <span className="nav-icon">🏬</span>
            Manage Stores
          </Link>
          <Link 
            to="/admin/users" 
            className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <span className="nav-icon">👤</span>
            User Management
          </Link>
          <Link 
            to="/admin/settings" 
            className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span className="nav-icon">⚙️</span>
            Settings
          </Link>
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-avatar">👩‍💼</span>
            <div>
              <p className="user-name">{currentUser?.name}</p>
              <p className="user-role">Administrator</p>
            </div>
          </div>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-content">
        <header className="content-header">
          <h1>Dashboard Overview</h1>
          <div className="header-actions">
            <button className="action-btn refresh">
              Refresh Data
            </button>
            <button className="action-btn export">
              Export Report
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <section className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="stat-card">
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-info">
                <h3>{stat.title}</h3>
                <p className="stat-value">{stat.value}</p>
                <p className={`stat-change ${stat.change.startsWith('+') ? 'positive' : 'negative'}`}>
                  {stat.change}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Recent Stores Table */}
        <section className="recent-section">
          <h2>Recently Added Stores</h2>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Store Name</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentStores.map(store => (
                  <tr key={store.id}>
                    <td>{store.name}</td>
                    <td>{store.owner}</td>
                    <td>
                      <span className={`status-badge ${store.status}`}>
                        {store.status}
                      </span>
                    </td>
                    <td>
                      <button className="table-btn view">View</button>
                      <button className="table-btn edit">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link to="/admin/stores" className="view-all-link">
            View All Stores →
          </Link>
        </section>
      </main>
    </div>
  );
}