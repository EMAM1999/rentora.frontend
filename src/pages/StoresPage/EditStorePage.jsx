import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/xapi';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StoreTypeSelect from '../../components/search/StoreTypeSelect';
import { WeekTimeCards } from '../../components/common/WeekTimeCards';

export default function EditStorePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    type_id: '',
    description: '',
    address: '',
    latitude: '',
    longitude: '',
    working_hours: '',
    contact_email: '',
    contact_phone: '',
    website: '',
    is_active: true
  });

  useEffect(() => {
    fetchStoreDetails();
  }, [id]);

  const fetchStoreDetails = async () => {
    try {
      const response = await api.get(`/stores/${id}`);
      const store = response.data.store;

      // Check if user is owner
      if (user?.id !== store.owner_user_id) {
        toast.error('You are not authorized to edit this store');
        navigate('/dashboard');
        return;
      }

      setFormData({
        name: store.name || '',
        type_id: store.type_id || '',
        category_id: store.category_id || '',
        description: store.description || '',
        address: store.address || '',
        latitude: store.latitude || '',
        longitude: store.longitude || '',
        working_hours: store.working_hours || '',
        contact_email: store.contact_email || '',
        contact_phone: store.contact_phone || '',
        website: store.website || '',
        is_active: store.is_active === 1
      });
    } catch (error) {
      toast.error('Failed to load store details');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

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

    try {
      await api.put(`/stores/${id}`, formData);
      toast.success('Store updated successfully!');
      navigate(`/stores/${id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update store');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="edit-store">
      <h1 className="edit-store-title">Edit Store</h1>

      <form onSubmit={handleSubmit} className="edit-store-form">
        <div className="edit-store-section">
          <h2 className="edit-store-section-title">Basic Information</h2>

          <div className="edit-store-grid">
            <div className="edit-store-form-group">
              <label className="edit-store-label">Store Name <span className="required">*</span></label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="edit-store-input"
                required
              />
            </div>

            <div className="edit-store-form-group">
              <label className="edit-store-label">Store Type <span className="required">*</span></label>
              {console.log(formData.category_id)}
              <StoreTypeSelect
                onChange={handleChange}
                value={formData.type_id}
                categoryFilter={formData.category_id}
                className="edit-store-input"
                placeholder='Store Type'
                showCounts={true}
                required
              />

              {/* <input
                type="text"
                name="type_id"
                value={formData.type_id}
                onChange={handleChange}
                className="edit-store-input"
                required
              /> */}
            </div>
          </div>

          <div className="edit-store-form-group">
            <label className="edit-store-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="edit-store-textarea"
              rows="4"
            />
          </div>
        </div>

        <div className="edit-store-section">
          <h2 className="edit-store-section-title">Location</h2>

          <div className="edit-store-form-group">
            <label className="edit-store-label">Address <span className="required">*</span></label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="edit-store-input"
              required
            />
          </div>

          <div className="edit-store-grid">
            <div className="edit-store-form-group">
              <label className="edit-store-label">Latitude</label>
              <input
                type="number"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                step="any"
                className="edit-store-input"
              />
            </div>
            <div className="edit-store-form-group">
              <label className="edit-store-label">Longitude</label>
              <input
                type="number"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                step="any"
                className="edit-store-input"
              />
            </div>
          </div>
        </div>

        <div className="edit-store-section">
          <h2 className="edit-store-section-title">Contact Information</h2>

          <div className="edit-store-grid">
            <div className="edit-store-form-group">
              <label className="edit-store-label">Contact Email</label>
              <input
                type="email"
                name="contact_email"
                value={formData.contact_email}
                onChange={handleChange}
                className="edit-store-input"
              />
            </div>
            <div className="edit-store-form-group">
              <label className="edit-store-label">Contact Phone</label>
              <input
                type="tel"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleChange}
                className="edit-store-input"
              />
            </div>
          </div>

          <div className="edit-store-form-group">
            <label className="edit-store-label">Website</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              className="edit-store-input"
            />
          </div>
        </div>

        <div className="edit-store-section">
          <h2 className="edit-store-section-title">Working Hours</h2>
          <WeekTimeCards
            data={formData.working_hours}
          />
          {/* <textarea
            name="working_hours"
            value={formData.working_hours}
            onChange={handleChange}
            className="edit-store-textarea"
            rows="4"
          /> */}
        </div>

        <div className="edit-store-section">
          <h2 className="edit-store-section-title">Status</h2>
          <div className="edit-store-checkbox-group">
            <label className="edit-store-checkbox-label">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="edit-store-checkbox"
              />
              Store is active (visible to public)
            </label>
          </div>
        </div>

        <div className="edit-store-actions">
          <button
            type="submit"
            disabled={submitting}
            className="edit-store-submit"
          >
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="edit-store-cancel"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}