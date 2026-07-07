import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { FaPlus, FaTrash, FaClock } from 'react-icons/fa';
import StoreTypeSelect from '../../components/search/StoreTypeSelect';
import { getStoresTypesRequest, postNewStoreRequest } from '../../services/requests/stores';

export default function CreateStorePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [storeTypes, setStoreTypes] = useState([]);
  const [storeCategories, setStoreCategories] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');

  // Working hours state
  const daysOfWeek = ['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  const [workingHours, setWorkingHours] = useState({
    saturday: { open: '09:00', close: '18:00', closed: false },
    sunday: { open: '09:00', close: '18:00', closed: false },
    monday: { open: '09:00', close: '18:00', closed: false },
    tuesday: { open: '09:00', close: '18:00', closed: false },
    wednesday: { open: '09:00', close: '18:00', closed: false },
    thursday: { open: '09:00', close: '18:00', closed: false },
    friday: { open: '09:00', close: '18:00', closed: true }
  });

  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    type_id: '',
    description: '',
    address: '',
    latitude: '',
    longitude: '',
    contact_email: '',
    contact_phone: '',
    website: '',
    social_links: JSON.stringify({ facebook: '', instagram: '', twitter: '' })
  });

  useEffect(() => {
    fetchStoreTypes();
  }, []);

  const fetchStoreTypes = async () => {
    setLoadingTypes(true);
    getStoresTypesRequest({
      setIsLoading: setLoadingTypes,
      onSuccess: (data) => {
        setStoreTypes(data.types || []);
        setStoreCategories(data.categories || []);
      },
      onFailure: (error) => {
        console.error('Failed to fetch store types:', error.data.message);
        toast.error('Failed to load store types');
      }
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleWorkingHoursChange = (day, field, value) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value }
    }));
  };

  const toggleDayClosed = (day) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], closed: !prev[day].closed }
    }));
  };

  const getWorkingHoursJSON = () => {
    const hours = {};
    daysOfWeek.forEach(day => {
      const dayData = workingHours[day];
      if (dayData.closed) {
        hours[day] = null;
      } else {
        hours[day] = {
          open: dayData.open,
          close: dayData.close
        };
      }
    });
    return JSON.stringify(hours);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const submitData = {
      ...formData,
      slug: formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      working_hours: getWorkingHoursJSON()
    };
    postNewStoreRequest({
      body: submitData,
      setIsLoading: setLoading,
      onSuccess: (data) => {
        toast.success('Store created successfully! Waiting for admin approval.');
        navigate(`/stores/${response.data.storeId}`);
      },
      onFailure: (error) => {
        toast.error(error?.data?.message || 'Failed to create store');
      }
    });
  };

  // Get filtered types based on selected category
  const getFilteredTypes = () => {
    if (!selectedCategory) return storeTypes;
    return storeTypes.filter(type => type.category_id === parseInt(selectedCategory));
  };

  if (loading || loadingTypes) return <LoadingSpinner />;

  return (
    <div className="create-store">
      <h1 className="create-store-title">Create New Store</h1>
      <p className="create-store-subtitle">Your store will be reviewed by an admin before going live</p>

      <form onSubmit={handleSubmit} className="create-store-form">
        {/* Basic Information */}
        <div className="create-store-section">
          <h2 className="create-store-section-title">Basic Information</h2>

          <div className="create-store-grid">
            <div className="create-store-form-group">
              <label className="create-store-label">Store Category<span className="required">*</span></label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className="create-store-select"
                required
              >
                <option value="">Select a store category</option>

                {/* Show categories as optgroups */}
                {storeCategories.map(category => {
                  const typesInCategory = storeTypes.filter(t => t.category_id === category.id);
                  if (typesInCategory.length === 0) return null;
                  return (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  );
                })}
              </select>
              {/* {formData.type_id && (
                <p className="create-store-hint">
                  {storeTypes.find(t => t.id === parseInt(formData.type_id))?.category_name && (
                    <>Category: {storeTypes.find(t => t.id === parseInt(formData.type_id))?.category_name}</>
                  )}
                </p> 
              )}*/}
            </div>

            <div className="create-store-form-group">
              <label className="create-store-label">Store Type <span className="required">*</span></label>

              {console.log(formData.type)}
              <StoreTypeSelect
                value={formData.type_id}
                onChange={(e) => {
                  setFormData({ ...formData, "type_id": e.target.value });
                }}
                className="create-store-select"
                showCounts={true}
                placeholder="Store Type"
                categoryFilter={formData.category_id}
              />

              {/* {formData.type_id && (
                <p className="create-store-hint">
                  {storeTypes.find(t => t.id === parseInt(formData.type_id))?.category_name && (
                    <>Category: {storeTypes.find(t => t.id === parseInt(formData.type_id))?.category_name}</>
                  )}
                </p>
              )} */}
            </div>
          </div>

          <div className="create-store-form-group">
            <div className="create-store-form-group">
              <label className="create-store-label">Store Name <span className="required">*</span></label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="create-store-input"
                required
                placeholder="My Awesome Store"
              />
            </div>
          </div>

          <div className="create-store-form-group">
            <label className="create-store-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="create-store-textarea"
              rows="4"
              placeholder="Tell us about your store..."
            />
          </div>
        </div>

        {/* Location */}
        <div className="create-store-section">
          <h2 className="create-store-section-title">Location</h2>

          <div className="create-store-form-group">
            <label className="create-store-label">Address <span className="required">*</span></label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="create-store-input"
              required
              placeholder="123 Main Street, City, Country"
            />
          </div>

          <div className="create-store-grid">
            <div className="create-store-form-group">
              <label className="create-store-label">Latitude <span className="required">*</span></label>
              <input
                type="number"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                step="any"
                className="create-store-input"
                placeholder="40.7128"
              />
            </div>
            <div className="create-store-form-group">
              <label className="create-store-label">Longitude<span className="required">*</span></label>
              <input
                type="number"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                step="any"
                className="create-store-input"
                placeholder="-74.0060"
              />
            </div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="create-store-section">
          <h2 className="create-store-section-title">
            <FaClock /> Working Hours
          </h2>
          <p className="create-store-hint">Set your store's operating hours for each day</p>

          <div className="working-hours-grid">
            {daysOfWeek.map((day) => (
              <div key={day} className="working-hours-day">
                <div className="working-hours-header">
                  <label className="working-hours-day-label">
                    {day.charAt(0).toUpperCase() + day.slice(1)}
                  </label>
                  <label className="working-hours-closed-label">
                    <input
                      type="checkbox"
                      checked={workingHours[day].closed}
                      onChange={() => toggleDayClosed(day)}
                    />
                    Closed
                  </label>
                </div>
                <div className="working-hours-inputs">
                  <input
                    type="time"
                    value={workingHours[day].open}
                    onChange={(e) => handleWorkingHoursChange(day, 'open', e.target.value)}
                    disabled={workingHours[day].closed}
                    className="working-hours-time"
                  />
                  <span className="working-hours-separator">to</span>
                  <input
                    type="time"
                    value={workingHours[day].close}
                    onChange={(e) => handleWorkingHoursChange(day, 'close', e.target.value)}
                    disabled={workingHours[day].closed}
                    className="working-hours-time"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Information */}
        <div className="create-store-section">
          <h2 className="create-store-section-title">Contact Information</h2>

          <div className="create-store-grid">
            <div className="create-store-form-group">
              <label className="create-store-label">Contact Email</label>
              <input
                type="email"
                name="contact_email"
                value={formData.contact_email}
                onChange={handleChange}
                className="create-store-input"
                placeholder="store@example.com"
              />
            </div>
            <div className="create-store-form-group">
              <label className="create-store-label">Contact Phone</label>
              <input
                type="tel"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleChange}
                className="create-store-input"
                placeholder="+1234567890"
              />
            </div>
          </div>

          <div className="create-store-form-group">
            <label className="create-store-label">Website</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              className="create-store-input"
              placeholder="https://mystore.com"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="create-store-actions">
          <button
            type="submit"
            disabled={loading}
            className="create-store-submit"
          >
            {loading ? 'Creating...' : 'Create Store'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="create-store-cancel"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}