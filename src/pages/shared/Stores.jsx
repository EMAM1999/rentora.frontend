import React from 'react';

import { useState, useEffect } from 'react';
import { searchStores } from '../../services/requests/apiRequests';
import StoreFilters from '../../components/search/StoreFilters';
import StoreCard from '../../components/store/StoreCard';
import { createGetRequest } from '../../services/request';

export function Stores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    // Get user location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      (error) => console.error('Geolocation error:', error)
    );

    loadStores();
  }, []);

  const loadStores = async (filters = {}) => {
    setLoading(true);

    // const results = await searchStores(filters, userLocation);
    setStores(results);
    setLoading(false);
  };

  const handleFilter = (filters) => {
    loadStores(filters);
  };

  return (
    <div className="stores-page">
      <div className="stores-header">
        <h1>Find Stores Near You</h1>
        {userLocation && (
          <p className="location-text">
            📍 Searching near: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
          </p>
        )}
      </div>

      <div className="stores-content">
        <StoreFilters onFilter={handleFilter} />

        {loading ? (
          <div className="loading-spinner">Loading stores...</div>
        ) : (
          <div className="stores-grid">
            {stores.length > 0 ? (
              stores.map(store => (
                <StoreCard
                  key={store.id}
                  store={store}
                  userLocation={userLocation}
                />
              ))
            ) : (
              <p className="no-results">No stores match your filters</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}