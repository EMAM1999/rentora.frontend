// pages/StoresPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import api from '../../services/xapi';
import StoreCard from '../../components/common/StoreCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import Announcements from '../../components/common/Announcements';
import { getApprovedStoresRequest } from '../../services/requests/stores';
import SearchStores from '../../components/ui/SearchStores';

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category_id: '',
    type_id: '',
    sort: 'newest'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalItems: 0
  });
  const { isAuthenticated } = useAuth();

  const fetchStores = async (searchParams = filters) => {
    try {
      setLoading(true);
      const body = {
        limit: 12,
        page: pagination.currentPage,
      };
      if (searchParams.search) body.search = searchParams.search;
      if (searchParams.type_id) body.type_id = searchParams.type_id;
      if (searchParams.category_id) body.category_id = searchParams.category_id;
      if (searchParams.sort) body.sort = searchParams.sort;
      if (searchParams.lat && searchParams.lng) {
        body.lat = searchParams.lat;
        body.lng = searchParams.lng;
      }

      getApprovedStoresRequest({
        body,
        setIsLoading: setLoading,
        onSuccess: (data) => {
          setStores(data.stores || []);
          setPagination({
            currentPage: data.pagination?.currentPage || 1,
            totalPages: data.pagination?.totalPages || 0,
            totalItems: data.pagination?.totalItems || 0
          });
        }
      });
    } catch (error) {
      console.error('Failed to fetch stores:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchParams) => {
    setFilters(searchParams);
    setPagination({ ...pagination, currentPage: 1 });
    fetchStores(searchParams);
  };


  // Initial load
  useEffect(() => {
    fetchStores(filters);
  }, [pagination.currentPage]);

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
        {/* {isAuthenticated && (
          <Link to="/create-store" className="stores-create-btn">
            <FaPlus /> Create Store
          </Link>
        )} */}
      </div>

      <SearchStores
        filters={{
          limit: 12,
          page: pagination.currentPage
        }}
        onLoading={setLoading}
        onSearch={(data) => {
          setPagination((prev) => ({
            ...prev,
            currentPage: data.pagination?.currentPage || 1,
            totalPages: data.pagination?.totalPages || 0,
            totalItems: data.pagination?.totalItems || 0,
          }));
        }} enableCategoryFilter={true}
        enableTypeFilter={true}
        enableOrderFilter={true}
        enableAdding={false}
        enableDistanceFilter={true}
        placeholder="Search stores..."
        createStoreLink="/create-store"
      />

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
          <button onClick={() => {
            setFilters({ search: '', type: '', category: '', sort: 'newest' });
            setPagination({ ...pagination, currentPage: 1 });
            fetchStores({ search: '', type: '', category: '', sort: 'newest' });
          }} className="stores-empty-btn">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}