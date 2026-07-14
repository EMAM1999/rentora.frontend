import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  FaStore, FaCheck, FaTimes, FaEye, FaTrash,
  FaPlus, FaEdit, FaBullhorn, FaImage, FaLink,
  FaCalendar, FaUsers, FaChartLine, FaClock
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { getAllStoresRequest, getPendingStoresRequest, postNewAnnouncementRequest, putAnnouncementRequest, putStoreApproveRequest } from '../../services/requests/Admin';
import { getAnnouncementsRequest } from '../../services/requests/Announcements';
import { deleteStoreRequest, getStoresTypesRequest } from '../../services/requests/stores';
import { DynamicIcon } from '../../components/ui/DynamicIcon';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [pendingStores, setPendingStores] = useState([]);
  const [allStores, setAllStores] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [storeTypes, setStoreTypes] = useState([]);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = () => {
    getPendingStoresRequest({
      setData: (data) => setPendingStores(data.stores || []),
      onFailure: (error) => toast.error('Failed to load Pending Stores data')
    });
    getAllStoresRequest({
      // setIsLoading: setLoading,
      setData: (data) => setAllStores(data.stores || []),
    });
    getAnnouncementsRequest({
      // setIsLoading: setLoading,
      setData: (data) => setAnnouncements(data.announcements || []),
      onFailure: (error) => toast.error('Failed to load Announcements data')
    });
    getStoresTypesRequest({
      // setIsLoading: setLoading,
      setData: (data) => setStoreTypes(data.types || []),
    });
  };

  const handleApproveStore = async (storeId, approved) => {
    putStoreApproveRequest({
      id: storeId,
      body: {
        approved,
        rejection_reason: ''
      },
      onSuccess: (_) => {
        toast.success(`Store ${approved ? 'approved' : 'rejected'} successfully`);
        fetchAdminData();
      },
      onFailure: (error) => {
        toast.error(error?.data?.message || 'Action failed');
      }
    });
  };

  const handleDeleteStore = async (storeId) => {
    if (!confirm('Are you sure you want to delete this store?')) return;
    deleteStoreRequest({
      id: storeId,
      onSuccess: (data) => {
        toast.success('Store deleted successfully');
        fetchAdminData();
      },
      onFailure: (error) => {
        toast.error('Failed to delete store');
      },
    });
  };

  const handleCreateAnnouncement = async (data) => {
    if (editingAnnouncement) {
      putAnnouncementRequest({
        id: editingAnnouncement.id,
        body: data,
        onSuccess: (data) => {
          toast.success('Announcement updated successfully');
          setShowAnnouncementForm(false);
          setEditingAnnouncement(null);
          fetchAdminData();
        },
        onFailure: (error) => {
          toast.error(error.response?.data?.message || 'Action failed');
        }
      });
    } else {
      postNewAnnouncementRequest({
        body: data,
        onSuccess: (data) => {
          toast.success('Announcement created successfully');
          setShowAnnouncementForm(false);
          setEditingAnnouncement(null);
          fetchAdminData();
        },
        onFailure: (error) => {
          toast.error(error.response?.data?.message || 'Action failed');
        }
      });
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await api.delete(`/admin/announcements/${id}`);
      toast.success('Announcement deleted successfully');
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to delete announcement');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-dashboard">
      <div className="dashboard-welcome">
        <h1 className="dashboard-title">Admin Dashboard</h1>
        <p className="dashboard-subtitle">Manage stores, announcements, and platform settings</p>
      </div>

      {/* Stats */}
      <div className="admin-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-blue">
            <FaStore />
          </div>
          <div>
            <div className="admin-stat-value">{allStores.length}</div>
            <div className="admin-stat-label">Total Stores</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-yellow">
            <FaClock />
          </div>
          <div>
            <div className="admin-stat-value">{pendingStores.length}</div>
            <div className="admin-stat-label">Pending Approval</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-green">
            <FaBullhorn />
          </div>
          <div>
            <div className="admin-stat-value">{announcements.filter(a => a.is_active).length}</div>
            <div className="admin-stat-label">Active Announcements</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-purple">
            <FaUsers />
          </div>
          <div>
            <div className="admin-stat-value">{storeTypes.length}</div>
            <div className="admin-stat-label">Store Types</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          Pending Stores {pendingStores.length > 0 && `(${pendingStores.length})`}
        </button>
        <button
          className={`admin-tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Stores
        </button>
        <button
          className={`admin-tab ${activeTab === 'announcements' ? 'active' : ''}`}
          onClick={() => setActiveTab('announcements')}
        >
          Announcements
        </button>
        <button
          className={`admin-tab ${activeTab === 'types' ? 'active' : ''}`}
          onClick={() => setActiveTab('types')}
        >
          Store Types
        </button>
      </div>

      {/* Tab Content */}
      <div className="admin-content">
        {/* Pending Stores */}
        {activeTab === 'pending' && (
          <div className="admin-section">
            <h2>Pending Stores</h2>
            {pendingStores.length === 0 ? (
              <p className="admin-empty">No pending stores</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Store</th>
                      <th>Owner</th>
                      <th>Type</th>
                      <th>Submitted</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingStores.map((store) => (
                      <tr key={store.id}>
                        <td>
                          <div className="admin-store-info">
                            <strong>{store.name}</strong>
                            <span className="admin-store-address">{store.address}</span>
                          </div>
                        </td>
                        <td>{store.owner_name}</td>
                        <td>{store.type_name || 'N/A'}</td>
                        <td>{new Date(store.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="admin-actions">
                            <button
                              className="admin-action-btn approve"
                              onClick={() => handleApproveStore(store.id, true)}
                              title="Approve"
                            >
                              <FaCheck />
                            </button>
                            <button
                              className="admin-action-btn reject"
                              onClick={() => handleApproveStore(store.id, false)}
                              title="Reject"
                            >
                              <FaTimes />
                            </button>
                            <button
                              className="admin-action-btn delete"
                              onClick={() => handleDeleteStore(store.id)}
                              title="Delete"
                            >
                              <FaTrash />
                            </button>
                            <button
                              className="admin-action-btn view"
                              onClick={() => window.open(`/stores/${store.id}`, '_blank')}
                              title="View"
                            >
                              <FaEye />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* All Stores */}
        {activeTab === 'all' && (
          <div className="admin-section">
            <h2>All Stores</h2>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Store</th>
                    <th>Owner</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Views</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allStores.map((store) => (
                    <tr key={store.id}>
                      <td>
                        <div className="admin-store-info">
                          <strong>{store.name}</strong>
                          <span className="admin-store-address">{store.address}</span>
                        </div>
                      </td>
                      <td>{store.owner_name}</td>
                      <td>{store.type_name || 'N/A'}</td>
                      <td>
                        <span className={`admin-status ${store.is_approved ? 'approved' : 'pending'}`}>
                          {store.is_approved ? 'Approved' : 'Pending'}
                        </span>
                      </td>
                      <td>{store.view_count || 0}</td>
                      <td>
                        <div className="admin-actions">
                          <button
                            className="admin-action-btn delete"
                            onClick={() => handleDeleteStore(store.id)}
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                          <button
                            className="admin-action-btn view"
                            onClick={() => window.open(`/stores/${store.id}`, '_blank')}
                            title="View"
                          >
                            <FaEye />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Announcements */}
        {activeTab === 'announcements' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <h2>Announcements</h2>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingAnnouncement(null);
                  setShowAnnouncementForm(true);
                }}
              >
                <FaPlus /> New Announcement
              </button>
            </div>

            <div className="admin-announcements-grid">
              {announcements.map((announcement) => (
                <div key={announcement.id} className="admin-announcement-card">
                  {announcement.image_url && (
                    <img
                      src={announcement.image_url}
                      alt={announcement.title}
                      className="admin-announcement-image"
                    />
                  )}
                  <div className="admin-announcement-content">
                    <div className="admin-announcement-header">
                      <h3>{announcement.title}</h3>
                      <span className={`admin-announcement-type ${announcement.type}`}>
                        {announcement.type}
                      </span>
                    </div>
                    <p>{announcement.content}</p>
                    <div className="admin-announcement-meta">
                      <span>
                        <FaUsers /> {announcement.target_audience}
                      </span>
                      {announcement.is_featured && (
                        <span className="featured-badge">⭐ Featured</span>
                      )}
                      <span className={`admin-status ${announcement.is_active ? 'approved' : 'pending'}`}>
                        {announcement.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="admin-announcement-actions">
                      <button
                        className="admin-action-btn edit"
                        onClick={() => {
                          setEditingAnnouncement(announcement);
                          setShowAnnouncementForm(true);
                        }}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="admin-action-btn delete"
                        onClick={() => handleDeleteAnnouncement(announcement.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Store Types */}
        {activeTab === 'types' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <h2>Store Types</h2>
              {/* TODO: add action */}
              <button className="btn btn-primary">
                <FaPlus /> New Type
              </button>
            </div>
            <div className="admin-types-grid">
              {storeTypes.map((type) => (
                <div key={type.id} className="admin-type-card">
                  <div className="admin-type-icon">
                    {type.icon ? <DynamicIcon iconName={type.icon} /> : '🏪'}
                  </div>
                  <div className="admin-type-info">
                    <h4>{type.name}</h4>
                    <p>{type.category_name || 'Uncategorized'}</p>
                    <span className="admin-type-count">{type.store_count || 0} stores</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Announcement Form Modal */}
      {showAnnouncementForm && (
        <div className="admin-modal-overlay" onClick={() => setShowAnnouncementForm(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingAnnouncement ? 'Edit' : 'Create'} Announcement</h2>
              <button
                className="admin-modal-close"
                onClick={() => setShowAnnouncementForm(false)}
              >
                <FaTimes />
              </button>
            </div>
            <AnnouncementForm
              initialData={editingAnnouncement}
              onSubmit={handleCreateAnnouncement}
              onCancel={() => setShowAnnouncementForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Announcement Form Component
function AnnouncementForm({ initialData, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    content: initialData?.content || '',
    type: initialData?.type || 'announcement',
    image_url: initialData?.image_url || '',
    link_url: initialData?.link_url || '',
    target_audience: initialData?.target_audience || 'all',
    is_featured: initialData?.is_featured || false,
    start_date: initialData?.start_date || '',
    end_date: initialData?.end_date || '',
    display_order: initialData?.display_order || 0,
    is_active: initialData?.is_active !== undefined ? initialData.is_active : true
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onSubmit(formData);
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="admin-form">
      <div className="form-group">
        <label>Title *</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label>Content *</label>
        <textarea
          name="content"
          value={formData.content}
          onChange={handleChange}
          rows="4"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Type</label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
          >
            <option value="announcement">Announcement</option>
            <option value="ad">Ad</option>
            <option value="promotion">Promotion</option>
            <option value="alert">Alert</option>
          </select>
        </div>
        <div className="form-group">
          <label>Target Audience</label>
          <select
            name="target_audience"
            value={formData.target_audience}
            onChange={handleChange}
          >
            <option value="all">All Users</option>
            <option value="guests">Guests Only</option>
            <option value="registered">Registered Users Only</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Image URL</label>
          <input
            type="url"
            name="image_url"
            value={formData.image_url}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
        </div>
        <div className="form-group">
          <label>Link URL</label>
          <input
            type="url"
            name="link_url"
            value={formData.link_url}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Start Date</label>
          <input
            type="datetime-local"
            name="start_date"
            value={formData.start_date}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>End Date</label>
          <input
            type="datetime-local"
            name="end_date"
            value={formData.end_date}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Display Order</label>
          <input
            type="number"
            name="display_order"
            value={formData.display_order}
            onChange={handleChange}
            min="0"
          />
        </div>
        <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              name="is_featured"
              checked={formData.is_featured}
              onChange={handleChange}
            />
            Featured
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
            />
            Active
          </label>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? 'Saving...' : initialData ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
}