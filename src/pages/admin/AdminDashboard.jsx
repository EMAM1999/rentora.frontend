import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  FaStore, FaCheck, FaTimes, FaEye, FaTrash,
  FaPlus, FaEdit, FaBullhorn, FaImage, FaLink,
  FaCalendar, FaUsers, FaChartLine, FaClock
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
  deleteStoreRequest, deleteStoreTypeRequest, getAllStoresRequest,
  getPendingStoresRequest, postStoreTypeRequest, putStoreApproveRequest
} from '../../services/requests/Admin';
import { getAnnouncementsRequest, postAnnouncementRequest, putAnnouncementRequest } from '../../services/requests/Announcements';
import { DynamicIcon } from '../../components/ui/DynamicIcon';
import { StoreTypeCard } from './StoreTypeCard';
import { AdminStatCard } from './AdminStatCard';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { AnnouncementForm } from './AnnouncementForm';
import { StoreTypeForm } from './StoreTypeForm';
import { getStoresTypesRequest } from '../../services/requests/stores';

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
  const [categories, setCategories] = useState([]);
  const [showTypeForm, setShowTypeForm] = useState(false);
  const [editingType, setEditingType] = useState(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = () => {
    getPendingStoresRequest({
      setData: (data) => setPendingStores(data.stores || []),
      onFailure: (error) => toast.error('Failed to load Pending Stores data')
    });
    getAllStoresRequest({
      setData: (data) => setAllStores(data.stores || []),
    });
    getAnnouncementsRequest({
      setData: (data) => setAnnouncements(data.announcements || []),
      onFailure: (error) => toast.error('Failed to load Announcements data')
    });
    getStoresTypesRequest({
      setData: (data) => {
        setStoreTypes(data.types || []);
        setCategories(data.categories || []);
      }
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
        fetchAdminData();
      }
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
      postAnnouncementRequest({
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

  const handleDeleteType = async (typeId) => {
    if (!confirm('Are you sure you want to delete this store type?')) return;

    deleteStoreTypeRequest({
      id: typeId,
      onSuccess: () => {
        fetchAdminData();
      }
    });
  };

  const handleCreateType = async (data) => {
    postStoreTypeRequest({
      body: data,
      onSuccess: (_) => {
        setShowTypeForm(false);
        setEditingType(null);
        fetchAdminData();
      }
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-dashboard">
      {/* ... existing JSX ... */}
      <div className="dashboard-welcome">
        <h1 className="dashboard-title">Admin Dashboard</h1>
        <p className="dashboard-subtitle">Manage stores, announcements, and platform settings</p>
      </div>

      {/* Stats */}
      <div className="admin-stats">
        <AdminStatCard
          color="#2563eb"
          IconElement={FaStore}
          value={allStores.length}
          label={"Total Stores"}
        />
        <AdminStatCard
          color="#f59e0b"
          IconElement={FaClock}
          value={pendingStores.length}
          label={"Pending Approval"}
        />
        <AdminStatCard
          color="#008f37"
          IconElement={FaBullhorn}
          value={announcements.filter(a => a.is_active).length}
          label={"Active Announcements"}
        />
        <AdminStatCard
          color="#7c3aed"
          IconElement={FaUsers}
          value={storeTypes.length}
          label={"Store Types"}
        />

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
                      {announcement.is_featured? (
                        <span className="featured-badge">⭐ Featured</span>
                      ):<></>}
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
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingType(null);
                  setShowTypeForm(true);
                }}
              >
                <FaPlus /> New Type
              </button>
            </div>
            <div className="admin-types-grid">
              {storeTypes.sort((t1, t2) => t1.name > t2.name ? 1 : -1).map((type) => (
                <StoreTypeCard type={type} onDelete={handleDeleteType} />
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

      {/* Store Type Form Modal */}
      {showTypeForm && (
        <div className="admin-modal-overlay" onClick={() => setShowTypeForm(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingType ? 'Edit' : 'Create'} Store Type</h2>
              <button
                className="admin-modal-close"
                onClick={() => setShowTypeForm(false)}
              >
                <FaTimes />
              </button>
            </div>
            <StoreTypeForm
              initialData={editingType}
              onSubmit={handleCreateType}
              categories={categories}
              onCancel={() => setShowTypeForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
