import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaPlus } from 'react-icons/fa';
import api from '../../services/xapi';
import StoreCard from '../../components/common/StoreCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import Announcements from '../../components/common/Announcements';
import StoreTypeSelect from '../../components/search/StoreTypeSelect';
import { getApprovedStoresRequest } from '../../services/requests/stores';

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    sort: 'newest'
  });
  const [storeTypes, setStoreTypes] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalItems: 0
  });
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchStores();
    fetchStoreTypes();
  }, [filters, pagination.currentPage]);

  const fetchStores = async () => {
    try {
      // setLoading(true);
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.type) params.append('type', filters.type);
      if (filters.sort) params.append('sort', filters.sort);
      params.append('limit', 12);
      params.append('page', pagination.currentPage);

      getApprovedStoresRequest({
        params,
        setIsLoading: setLoading,
        onSuccess: (data) => {
          setStores(data.stores || []);
          setPagination({
            currentPage: data.pagination?.currentPage || 1,
            totalPages: data.pagination?.totalPages || 0,
            totalItems: data.pagination?.totalItems || 0
          });
        }
      })
      // const response = await api.get(`/stores?${params}`);
      // setStores(response.data.stores || []);
    } catch (error) {
      console.error('Failed to fetch stores:', error);
    } finally {
      // setLoading(false);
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

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPagination({ ...pagination, currentPage: 1 });
  };

  const clearFilters = () => {
    setFilters({ search: '', type: '', sort: 'newest' });
    setPagination({ ...pagination, currentPage: 1 });
  };

  return (
    <div className="stores-page">
      {/* Regular Announcements */}
      <Announcements
        showControls={true}
        showDismiss={true}
      />

      <div className="stores-header">
        <div>
          <h1 className="stores-title">Browse Stores</h1>
          <p className="stores-subtitle">Discover amazing stores and services</p>
        </div>
        {isAuthenticated && (
          <Link to="/create-store" className="stores-create-btn">
            <FaPlus /> Create Store
          </Link>
        )}
      </div>

      <div className="stores-filters">
        <div className="stores-search-wrapper">
          <FaSearch className="stores-search-icon" />
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search stores..."
            className="stores-search-input"
          />
        </div>

        <StoreTypeSelect
          value={filters.type}
          onChange={handleFilterChange}
          className="stores-select"
          showCounts={true}
          placeholder="All Types"
        // categoryFilter="Restaurant"
        />
        {/* <select
          name="type"
          value={filters.type}
          onChange={handleFilterChange}
          className="stores-select"
        >
          <option value="">All Types</option>
          {storeTypes.filter((type) => type.store_count > 0).map((type) => (
            <option key={type.store_type} value={type.store_type}>
              {type.name} ({type.store_count})
            </option>
          ))}
        </select> */}

        <select
          name="sort"
          value={filters.sort}
          onChange={handleFilterChange}
          className="stores-select"
        >
          <option value="newest">Newest First</option>
          <option value="rating">Highest Rated</option>
          <option value="views">Most Viewed</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : stores.length > 0 ? (
        <>
          <div className="stores-grid">
            {stores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="stores-pagination">
              <button
                onClick={() => setPagination({ ...pagination, currentPage: pagination.currentPage - 1 })}
                disabled={pagination.currentPage === 1}
                className="stores-pagination-btn"
              >
                Previous
              </button>
              <span className="stores-pagination-current">
                {pagination.currentPage} / {pagination.totalPages}
              </span>
              <button
                onClick={() => setPagination({ ...pagination, currentPage: pagination.currentPage + 1 })}
                disabled={pagination.currentPage === pagination.totalPages}
                className="stores-pagination-btn"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="stores-empty">
          <div className="stores-empty-icon">🔍</div>
          <p className="stores-empty-text">No stores found matching your criteria</p>
          <button onClick={clearFilters} className="stores-empty-btn">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}