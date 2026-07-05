import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { FaLocationArrow, FaPlus, FaSearch, FaTimes, FaStore, FaFilter, FaRuler } from 'react-icons/fa';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Marker Component with different icons based on status
const CustomMarker = ({ children, position, status, isOwner }) => {
  const status_icon = {
    "active": "marker-icon-active",
    "inactive": "marker-icon-inactive",
    "pending": "marker-icon-pending",
  };

  const getIcon = () => {
    let iconName = status_icon[status] || "marker-icon";
    if (isOwner) {
      iconName = "marker-icon-owner";
    }

    return L.icon({
      iconUrl: `/assets/images/leaflet/${iconName}.png`,
      iconRetinaUrl: `/assets/images/leaflet/${iconName}.png`,
      shadowUrl: '/assets/images/leaflet/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41],
    });
  };

  return <Marker position={position} icon={getIcon()}>{children}</Marker>;
};

// Component to handle map clicks for adding stores
const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    },
  });
  return null;
};

// Component to handle geolocation - Now with better visibility
const LocationControl = ({ setCenter, setUserLocation, userLocation }) => {
  const map = useMap();

  const handleLocate = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newLocation = [latitude, longitude];
          setUserLocation(newLocation);
          setCenter(newLocation);
          map.flyTo(newLocation, 15);
          toast.success('Location updated!');
        },
        (error) => {
          toast.error('Unable to get your location. Please check your permissions.');
          console.error('Geolocation error:', error);
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser.');
    }
  };

  return (
    <div className="leaflet-control leaflet-bar custom-location-control">
      <button
        onClick={handleLocate}
        className="locate-btn"
        title="Find my location"
      >
        <FaLocationArrow />
      </button>
    </div>
  );
};

// Main MapView Component
export function MapView({ onStoreSelect, selectedStoreId }) {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [center, setCenter] = useState([40.7128, -74.0060]);
  const [zoom, setZoom] = useState(13);
  const [userLocation, setUserLocation] = useState(null);
  const [showAddMarker, setShowAddMarker] = useState(false);
  const [newStoreLocation, setNewStoreLocation] = useState(null);
  const [showStoreForm, setShowStoreForm] = useState(false);
  const [filterRadius, setFilterRadius] = useState(10);
  const [filterType, setFilterType] = useState('');
  const [storeTypes, setStoreTypes] = useState([]);
  const mapRef = useRef();

  // Load stores and store types
  useEffect(() => {
    fetchStores();
    fetchStoreTypes();
  }, []);

  // Filter stores when location or radius changes
  useEffect(() => {
    if (userLocation) {
      fetchStores();
    }
  }, [userLocation, filterRadius, filterType]);

  const fetchStores = async () => {
    try {
      setLoading(true);
      let url = '/stores';
      const params = new URLSearchParams();

      if (filterType) {
        params.append('type', filterType);
      }

      if (userLocation) {
        params.append('lat', userLocation[0]);
        params.append('lng', userLocation[1]);
        params.append('radius', filterRadius);
      }

      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }

      const response = await api.get(url);
      setStores(response.data.stores || []);
    } catch (error) {
      console.error('Failed to fetch stores:', error);
      toast.error('Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  const fetchStoreTypes = async () => {
    try {
      const response = await api.get('/stores/types');
      setStoreTypes(response.data.types || []);
    } catch (error) {
      console.error('Failed to fetch store types:', error);
    }
  };

  const handleMapClick = (latlng) => {
    if (!user) {
      toast.error('Please login to add a store');
      return;
    }
    setNewStoreLocation([latlng.lat, latlng.lng]);
    setShowAddMarker(true);
    setShowStoreForm(true);
  };

  const handleAddStore = async (storeData) => {
    try {
      const formData = {
        ...storeData,
        latitude: newStoreLocation[0],
        longitude: newStoreLocation[1],
      };

      const response = await api.post('/stores', formData);
      toast.success('Store created successfully!');
      setShowStoreForm(false);
      setShowAddMarker(false);
      setNewStoreLocation(null);
      fetchStores();

      if (onStoreSelect) {
        onStoreSelect(response.data.storeId);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create store');
    }
  };

  const handleStoreClick = (storeId) => {
    if (onStoreSelect) {
      onStoreSelect(storeId);
    }
  };

  const handleUserLocation = (location) => {
    setUserLocation(location);
    setCenter(location);
  };

  const isStoreOwner = (store) => {
    return user && store.owner_user_id === user.id;
  };

  const applyFilters = () => {
    fetchStores();
    toast.info('Filters Applied');
  };
  const clearFilters = () => {
    setFilterType('');
    setFilterRadius(10);
    setUserLocation(null);
    fetchStores();
    toast.info('Filters cleared');
  };

  return (
    <div className="map-view">
      {/* Top Filters Bar - Clean and Organized */}
      <div className="map-filters-bar">
        <div className="filters-container">
          {/* Store Type Filter */}
          <div className="filter-item">
            <label className="filter-label">
              <FaStore className="filter-icon" />
              Store Type
            </label>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                if (userLocation) {
                  fetchStores();
                }
              }}
              className="filter-select"
            >
              <option value="">All Types</option>
              {storeTypes.map((type) => (
                <option key={type.store_type} value={type.store_type}>
                  {type.store_type} ({type.count})
                </option>
              ))}
            </select>
          </div>

          {/* Distance Filter */}
          <div className="filter-item">
            <label className="filter-label">
              <FaRuler className="filter-icon" />
              Distance
            </label>
            {userLocation ? (
              <select
                value={filterRadius}
                onChange={(e) => {
                  const newRadius = parseInt(e.target.value);
                  setFilterRadius(newRadius);
                  setFilterType(e.target.value);
                  fetchStores();
                }}
                className="filter-select"
              >
                <option value="1">1 km</option>
                <option value="3">3 km</option>
                <option value="5">5 km</option>
                <option value="10">10 km</option>
                <option value="20">20 km</option>
                <option value="30">30 km</option>
                <option value="50">50 km</option>
              </select>
            ) : (
              <div className="filter-placeholder">
                <FaLocationArrow className="placeholder-icon" />
                <span>Enable location</span>
              </div>
            )}
          </div>

          {/* Results Count */}
          <div className="filter-item results-count">
            <span className="count-number">{stores.length}</span>
            <span className="count-label">stores found</span>
            {userLocation && (
              <span className="count-radius">within {filterRadius}km</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="filter-actions">
            <button
              className="btn-clear-filters"
              onClick={applyFilters}
            >
              Apply Filter
            </button>
            <button
              className="btn-clear-filters"
              onClick={(e) => {
                clearFilters(); fetchStores();
              }}
            >
              Clear All
            </button>
            {user && (
              <button
                className="btn-add-store"
                onClick={() => setShowStoreForm(true)}
              >
                <FaPlus /> Add Store
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="map-container">
        <MapContainer
          center={center}
          zoom={zoom}
          minZoom={3}
          style={{ height: '100%', width: '100%' }}
          ref={mapRef}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          <MapClickHandler onMapClick={handleMapClick} />

          {/* Location Control - Now visible on the map */}
          <LocationControl
            setCenter={setCenter}
            setUserLocation={handleUserLocation}
            userLocation={userLocation}
          />

          {/* User Location Marker */}
          {userLocation && (
            <Marker
              position={userLocation}
              icon={L.divIcon({
                className: 'user-location-marker',
                html: '<div class="user-pulse"></div>',
                iconSize: [20, 20],
              })}
            >
              <Popup>
                <div className="map-popup">
                  <h4>Your Location</h4>
                  <p>You are here</p>
                  <p className="popup-radius">Showing stores within {filterRadius}km</p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Store Markers */}
          {stores.map((store) => (
            <CustomMarker
              key={store.id}
              position={[store.latitude ?? 30.911365, store.longitude ?? 31.055]}
              status={store.is_active ? 'active' : 'inactive'}
              isOwner={isStoreOwner(store)}
            >
              <Popup>
                <div className="map-popup">
                  <div className="popup-header">
                    <h3>{store.name}</h3>
                    {store.rating_avg > 0 && (
                      <span className="popup-rating">⭐ {store.rating_avg}</span>
                    )}
                  </div>
                  <p className="popup-type">{store.store_type}</p>
                  <p className="popup-address">{store.address}</p>
                  {store.description && (
                    <p className="popup-description">{store.description}</p>
                  )}
                  <div className="popup-actions">
                    <Link
                      to={`/stores/${store.id}`}
                      className="popup-link"
                      onClick={() => handleStoreClick(store.id)}
                    >
                      View Store
                    </Link>
                    {isStoreOwner(store) && (
                      <span className="popup-badge">Your Store</span>
                    )}
                  </div>
                </div>
              </Popup>
            </CustomMarker>
          ))}

          {/* New Store Location Preview */}
          {showAddMarker && newStoreLocation && (
            <Marker
              position={newStoreLocation}
              icon={L.divIcon({
                className: 'new-store-marker',
                html: '<div class="new-store-pulse">+</div>',
                iconSize: [30, 30],
              })}
            />
          )}
        </MapContainer>
      </div>

      {/* Add Store Modal */}
      {showStoreForm && (
        <div className="map-modal-overlay" onClick={() => setShowStoreForm(false)}>
          <div className="map-modal" onClick={(e) => e.stopPropagation()}>
            <div className="map-modal-header">
              <h2>Add New Store</h2>
              <button
                className="map-modal-close"
                onClick={() => setShowStoreForm(false)}
              >
                <FaTimes />
              </button>
            </div>
            <StoreForm
              location={newStoreLocation}
              onSubmit={handleAddStore}
              onCancel={() => setShowStoreForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Store Form Component
function StoreForm({ location, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    store_type: '',
    description: '',
    address: '',
    contact_email: '',
    contact_phone: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.store_type || !formData.address) {
      toast.error('Name, type, and address are required');
      return;
    }

    setSubmitting(true);
    await onSubmit(formData);
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="store-form">
      <div className="form-group">
        <label>Store Name *</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter store name"
          required
        />
      </div>

      <div className="form-group">
        <label>Store Type *</label>
        <input
          type="text"
          name="store_type"
          value={formData.store_type}
          onChange={handleChange}
          placeholder="e.g., Restaurant, Retail, Service"
          required
        />
      </div>

      <div className="form-group">
        <label>Address *</label>
        <input
          type="text"
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="Full address"
          required
        />
      </div>

      {location && (
        <div className="form-location-info">
          <p>📍 Location: {location[0].toFixed(6)}, {location[1].toFixed(6)}</p>
        </div>
      )}

      <div className="form-group">
        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
          placeholder="Describe your store..."
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Contact Email</label>
          <input
            type="email"
            name="contact_email"
            value={formData.contact_email}
            onChange={handleChange}
            placeholder="store@example.com"
          />
        </div>
        <div className="form-group">
          <label>Contact Phone</label>
          <input
            type="tel"
            name="contact_phone"
            value={formData.contact_phone}
            onChange={handleChange}
            placeholder="+1234567890"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Website</label>
        <input
          type="url"
          name="website"
          value={formData.website}
          onChange={handleChange}
          placeholder="https://mystore.com"
        />
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary"
        >
          {submitting ? 'Creating...' : 'Create Store'}
        </button>
      </div>
    </form>
  );
}

export default MapView;