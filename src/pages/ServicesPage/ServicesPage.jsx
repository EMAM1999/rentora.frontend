import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { FaCheck, FaDollarSign, FaClock, FaRocket } from 'react-icons/fa';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function ServicesPage() {
  const { user, isAuthenticated } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userStores, setUserStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    fetchServices();
    if (isAuthenticated) {
      fetchUserStores();
    }
  }, [isAuthenticated]);

  const fetchServices = async () => {
    try {
      const response = await api.get('/services');
      setServices(response.data.services || []);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStores = async () => {
    try {
      const response = await api.get('/users/me/stores');
      setUserStores(response.data.stores || []);
      if (response.data.stores?.length > 0) {
        setSelectedStore(response.data.stores[0]);
      }
    } catch (error) {
      console.error('Failed to fetch stores:', error);
    }
  };

  const handlePurchase = async (serviceId) => {
    if (!selectedStore) {
      toast.error('Please select a store first');
      return;
    }

    setPurchasing(true);
    try {
      await api.post(`/stores/${selectedStore.id}/services`, {
        service_id: serviceId,
        auto_renew: true
      });
      toast.success(`Service purchased successfully for ${selectedStore.name}!`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to purchase service');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="services-page">
      <div className="services-header">
        <h1 className="services-title">Platform Services</h1>
        <p className="services-subtitle">
          Enhance your store with powerful features and tools
        </p>
      </div>

      {isAuthenticated && userStores.length > 0 && (
        <div className="services-store-selector">
          <label className="services-store-label">Select Store:</label>
          <select
            value={selectedStore?.id || ''}
            onChange={(e) => {
              const store = userStores.find(s => s.id === parseInt(e.target.value));
              setSelectedStore(store);
            }}
            className="services-store-select"
          >
            {userStores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
          {selectedStore && (
            <span className="services-store-badge">
              <FaRocket /> {selectedStore.name}
            </span>
          )}
        </div>
      )}

      {!isAuthenticated && (
        <div className="services-login-prompt">
          <p>Login to purchase services for your stores</p>
        </div>
      )}

      <div className="services-grid">
        {services.map((service) => (
          <div key={service.id} className="service-card">
            <div className="service-header">
              <div className="service-icon">
                {service.icon ? (
                  <i className={`fas ${service.icon}`} />
                ) : (
                  <FaRocket />
                )}
              </div>
              <h3 className="service-name">{service.name}</h3>
            </div>

            <div className="service-price">
              <FaDollarSign className="service-price-icon" />
              <span className="service-price-amount">{service.price}</span>
              <span className="service-price-period">/{service.price_period}</span>
            </div>

            <p className="service-description">{service.description}</p>

            <div className="service-features">
              {service.features && service.features.map((feature, index) => (
                <div key={index} className="service-feature">
                   <FaCheck className="service-feature-icon" />
                   <span>{feature}</span>
                 </div>
              ))}
            </div>

            <button
              onClick={() => handlePurchase(service.id)}
              disabled={!isAuthenticated || !selectedStore || purchasing}
              className="service-purchase-btn"
            >
              {purchasing ? 'Processing...' : 'Purchase Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}