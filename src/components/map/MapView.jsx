import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { FaLocationArrow, FaPlus, FaSearch, FaTimes, FaStore, FaFilter, FaRuler, FaPhone, FaVoicemail, FaMailBulk, FaEnvelope } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import { getApprovedStoresRequest, getStoresTypesRequest } from '../../services/requests/stores';
import { getObjectStorage, setObjectStorage } from '../../utils/Storage';
import { getLocation, getTodayName, isInRangeTime } from '../../utils/helpers';
import { StoreTypeSelect } from '../ui/StoreTypeSelect';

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

// Component to handle geolocation - Fixed version
const LocationControl = ({ setCenter, setUserLocation, userLocation }) => {
  const map = useMap();

  const handleLocate = () => {
    const loadingToastId = toast.loading('Updating your location',
      {
        duration: Infinity
      }
    );

    const storedLocation = getObjectStorage('current_location');
    if (storedLocation) {
      const loadingToastId2 = toast.loading('Using your last loaded location.');
      toast.dismiss(loadingToastId2);
      setUserLocation(storedLocation);
      setCenter(storedLocation);
      map.flyTo(storedLocation, 15);
    }

    getLocation()
      .then(loc => {
        toast.dismiss(loadingToastId);
        toast.success('Location updated !');
        const newLocation = [loc.latitude, loc.longitude];
        setUserLocation(newLocation);
        setCenter(newLocation);
        map.flyTo(newLocation, 15);
      })
      .catch(err => {
        toast.dismiss(loadingToastId);
        toast.error(err);
      });
  }
  useEffect(() => {
    if (!map) return;

    // Create custom control
    const CustomControl = L.Control.extend({
      onAdd: function () {
        const div = L.DomUtil.create('div', 'custom-location-control leaflet-bar');
        div.innerHTML = `
          <button 
            class="locate-btn" 
            title="Find my location"
            style="
              background: white;
              border: 2px solid rgba(0,0,0,0.2);
              border-radius: 4px;
              padding: 8px 12px;
              cursor: pointer;
              font-size: 18px;
              display: flex;
              align-items: center;
              justify-content: center;
              width: 34px;
              height: 34px;
              box-shadow: 0 1px 5px rgba(0,0,0,0.65);
            "
          >
            <svg 
              viewBox="0 0 24 24" 
              width="18" 
              height="18" 
              fill="none" 
              stroke="currentColor" 
              stroke-width="2"
            >
              <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
          </button>
        `;

        // Prevent click events from propagating to the map
        L.DomEvent.disableClickPropagation(div);

        // Add click handler
        const button = div.querySelector('.locate-btn');
        button.addEventListener('click', handleLocate);

        return div;
      }
    });

    // Add the control to the map
    const control = new CustomControl({ position: 'topright' });
    control.addTo(map);

    // Cleanup
    return () => {
      map.removeControl(control);
    };
  }, [map, handleLocate]);

  return null;
};

// Component for distance slider control on the map
const DistanceSliderControl = ({ distance, setDistance, userLocation, fetchStores }) => {
  const map = useMap();

  const handleDistanceChange = (e) => {
    const newDistance = parseInt(e.target.value);
    setDistance(newDistance);
    // if (userLocation) {
    //   fetchStores();
    // }
  };

  useEffect(() => {
    if (!map) return;

    // Create custom control for distance slider
    const DistanceControl = L.Control.extend({
      onAdd: function () {
        const div = L.DomUtil.create('div', 'custom-distance-control leaflet-bar leaflet-control');

        // Create the control HTML with native HTML slider
        div.innerHTML = `
          <div class="distance-control-content">
            <div class="distance-label">DISTANCE</div>
            
            <div class="distance-value-display">
              <span class="distance-number">${distance}</span>
              <span class="distance-unit">Km</span>
            </div>
            
            <div class="slider-wrapper-vertical">
              <input 
                type="range" 
                min="1" 
                max="50" 
                value="${distance}"
                class="distance-slider-html"
                orient="vertical"
              />
            </div>
            
                      
            <div class="distance-status">
              ${userLocation ? '<span class="status-active">● Active</span>' : '<span class="status-inactive">○ Location off</span>'}
            </div>
          </div>
        `;

        // Get the slider element
        const slider = div.querySelector('.distance-slider-html');

        // Update function
        const updateSlider = (e) => {

          const val = parseInt(e.target.value);

          // Update the displayed value
          const numberDisplay = div.querySelector('.distance-number');
          if (numberDisplay) numberDisplay.textContent = val;

          // Call the handler
          handleDistanceChange(e);
        };

        // Add event listeners
        // slider.addEventListener('input', updateSlider);
        slider.addEventListener('click', updateSlider);

        // Prevent map interactions
        L.DomEvent.disableClickPropagation(div);
        L.DomEvent.disableScrollPropagation(div);

        return div;
      }
    });

    const control = new DistanceControl({ position: 'topleft' });
    control.addTo(map);

    return () => {
      map.removeControl(control);
    };
  }, [map, distance, userLocation]);

  return null;
};

// Main MapView Component
export function MapView({ onStoreSelect, selectedStoreId }) {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [center, setCenter] = useState(getObjectStorage('current_location') ?? [30.911408914581322, 31.05496051396478]);
  const [zoom, setZoom] = useState(13);
  const [userLocation, setUserLocation] = useState(getObjectStorage('current_location'));
  const [showAddMarker, setShowAddMarker] = useState(false);
  const [newStoreLocation, setNewStoreLocation] = useState(null);
  const [showStoreForm, setShowStoreForm] = useState(false);
  const [filterRadius, setFilterRadius] = useState(10);
  const [filterType, setFilterType] = useState('');
  const [storeTypes, setStoreTypes] = useState([]);
  const [distance, setDistance] = useState(10);

  const mapRef = useRef();

  // Load stores and store types
  useEffect(() => {
    fetchStores();
    getStoresTypesRequest({
      onSuccess: (data) => {
        setStoreTypes(data.types || []);
      }
    });
  }, []);

  // Filter stores when location or radius changes
  useEffect(() => {

    if (userLocation) {
      fetchStores();
    }
  }, [userLocation, filterRadius, filterType]);


  const fetchStores = async () => {
    const params = {};
    if (filterType) {
      params['type'] = filterType;
    }

    if (userLocation) {
      params['lat'] = userLocation[0];
      params['lng'] = userLocation[1];
      params['radius'] = filterRadius;
    }
    // const queryString = params.toString();
    // if (queryString) {
    //   url += `?${queryString}`;
    // }

    getApprovedStoresRequest({
      params,
      setIsLoading: setLoading,
      onSuccess: (data) => {
        setStores(data.stores || []);
      },
      onFailure: (error) => {
        toast.error('Failed to load stores');
      }
    });
  };

  const handleMapClick = (latlng) => {
    if (!user) {
      toast.error('Please login to add a store');
      return;
    }
    setNewStoreLocation([latlng.lat, latlng.lng]);
    setShowAddMarker(true);
    // setShowStoreForm(true);
  };

  const handleAddStore = async (storeData) => {
    try {
      const formData = {
        ...storeData,
        latitude: newStoreLocation[0],
        longitude: newStoreLocation[1],
      };

      // postStore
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
    setObjectStorage('current_location', location);
    setCenter(location);
  };

  const isStoreOwner = (store) => {
    return user && store.owner_user_id === user.id;
  };

  const applyFilters = () => {
    fetchStores();
    toast.success('Filters Applied');
  };

  const clearFilters = () => {
    setFilterType('');
    setFilterRadius(10);
    setUserLocation(null);
    fetchStores();
    toast.success('Filters cleared');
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
            <StoreTypeSelect
              onChange={(e) => {
                setFilterType(e.target.value);
                if (userLocation) {
                  fetchStores();
                }
              }}
              value={filterType}
              className='filter-select'
              key="store_type"
              placeholder='All Types'
              showCounts={true}
            />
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
          {/* Location radius filter Control - Now visible on the map */}
          {userLocation &&
            <DistanceSliderControl
              distance={filterRadius}
              setDistance={setFilterRadius}
              userLocation={userLocation}
              fetchStores={fetchStores}
            />
          }

          {/* User Location Marker */}
          {(userLocation ?? getObjectStorage('current_location')) && (
            <Marker
              position={userLocation ?? getObjectStorage('current_location')}
              icon={L.divIcon({
                className: 'user-location-marker',
                html: '<div class="user-pulse"></div>',
                iconSize: [30, 30],
              })}
            >
              <Popup>
                <div className="map-popup">
                  <h4>Your Location</h4>
                  {/* <p>You are here</p> */}
                  <p className="popup-radius">Showing stores within {filterRadius}km</p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Store Markers */}
          {stores.map((store) => {
            let hours = store.working_hours[getTodayName()];
            let opened = isInRangeTime(hours?.open, hours?.close)

            return (
              <CustomMarker
                key={store.id}
                position={[store.latitude, store.longitude]}
                status={opened ? 'active' : 'inactive'}
                isOwner={isStoreOwner(store)}
              >
                <Popup>
                  <div className="map-popup">
                    <div className="popup-header">
                      <h3>{store.name}</h3>
                      {store.rating_avg > 0 && (
                        <span className="popup-rating">⭐ {Math.round(store.rating_avg, 2)}</span>
                      )}
                    </div>
                    <p className="popup-type">{store.store_type}</p>
                    <p className="popup-phone">
                      <a href={`tel:${store.contact_phone}`}>
                        <FaPhone /> {store.contact_phone}
                      </a>
                    </p>
                    <p className="popup-email">
                      <a href={`mailto::${store.contact_email}`}>
                        <FaEnvelope /> {store.contact_email}
                      </a>
                    </p>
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
            )
          })}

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