// components/common/SearchStores.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaPlus, FaLocationArrow, FaTimes, FaRuler, FaStore, FaArrowCircleDown, FaFolder } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { CustomSelect } from '../ui/CustomSelect';
import { StoreTypeSelect } from '../ui/StoreTypeSelect';
import { getApprovedStoresRequest, getStoresTypesRequest } from '../../services/requests/stores';
import { getObjectStorage, setObjectStorage } from '../../utils/Storage';
import toast from 'react-hot-toast';
import { equalNumbers } from '../../utils/helpers';

export default function SearchStores({
    filters = {},
    onLoading,
    onSearch,
    onAdd,
    onSetLocation,
    enableCategoryFilter = true,
    enableTypeFilter = true,
    enableOrderFilter = true,
    enableAdding = true,
    enableDistanceFilter = true,
    className = '',
    placeholder = 'Search stores...',
    // createStoreLink = '/create-store',
    onClearFilters,
}) {
    const { isAuthenticated } = useAuth();
    const [oldSearchFilters, setOldSearchFilters] = useState(null);
    const [searchFilters, setSearchFilters] = useState({
        search: '',
        category_id: null,
        type_id: null,
        sort: 'newest',
        radius: 10,
        ...filters
    });
    const [stores, setStores] = useState([]);
    const [enableSearch, setEnableSearch] = useState(true);
    const [storeCategories, setStoreCategories] = useState([]);
    const [location, setLocation] = useState(null);
    // const [locationError, setLocationError] = useState(null);
    const [isLocating, setIsLocating] = useState(false);

    // Load location from localStorage on mount
    useEffect(() => {
        if (onSetLocation)
            onSetLocation(location)
    }, [location]);

    useEffect(() => {

        let x =
            searchFilters?.search != oldSearchFilters?.search
            ||
            searchFilters?.category_id != oldSearchFilters?.category_id
            ||
            searchFilters?.type_id != oldSearchFilters?.type_id
            ||
            searchFilters?.sort != oldSearchFilters?.sort
            ||
            searchFilters?.radius != oldSearchFilters?.radius
            // ||
            // !equalNumbers(location?.lat, oldSearchFilters?.lat)
            // ||
            // !equalNumbers(location?.lng, oldSearchFilters?.lng)
            ;
        
        setEnableSearch(() => x);
    }, [location, searchFilters]);

    useEffect(() => {
        const savedLocation = getObjectStorage('current_location');
        if (savedLocation) {
            setLocation(savedLocation);
        }
    }, []);

    // Fetch store categories when needed
    useEffect(() => {
        if (enableCategoryFilter && !enableTypeFilter) {
            getStoresTypesRequest({
                onSuccess: (data) => {
                    setStoreCategories(data.categories || []);
                }
            });
        }
    }, [enableCategoryFilter]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;

        setSearchFilters(prev => ({ ...prev, [name]: value }));
        // triggerSearch({ ...searchFilters, [name]: value });
    };

    const handleSearchInputChange = (e) => {
        const { name, value } = e.target;
        setSearchFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        triggerSearch(searchFilters);
    };

    const triggerSearch = useCallback((filtersToUse) => {
        const searchParams = {
            ...filtersToUse,
            ...(location && enableDistanceFilter ? { lat: location?.lat, lng: location?.lng } : {})
        };

        getApprovedStoresRequest({
            body: searchParams,
            setIsLoading: onLoading,
            onSuccess: (data) => {
                setStores(data.stores);
                setEnableSearch(false);

                setOldSearchFilters((old) => searchParams);
                if (onSearch) {
                    onSearch(data);
                }
                // setPagination({
                //     currentPage: data.pagination?.currentPage || 1,
                //     totalPages: data.pagination?.totalPages || 0,
                //     totalItems: data.pagination?.totalItems || 0
                // });
            }
        });

    }, []);

    const handleGetLocation = () => {
        setIsLocating(true);

        const location = getObjectStorage('current_location');

        if (location) {
            setLocation(location);
            setIsLocating(false);
        }

        if (!navigator.geolocation) {
            toast.error('Geolocation is not supported by your browser');
            // setLocationError('Geolocation is not supported by your browser');
            setIsLocating(false);
            return;
        }

        // setLocationError(null);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const locationData = { lat: latitude, lng: longitude };
                setLocation(locationData);
                setObjectStorage('current_location', locationData);
                setIsLocating(false);
            },
            (error) => {
                setIsLocating(false);
                let errorMessage = 'Failed to get your location. ';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage += 'Please allow location access.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage += 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage += 'Location request timed out.';
                        break;
                    default:
                        errorMessage += 'Please try again.';
                }
                toast.error(errorMessage);
                // setLocationError(errorMessage);
                console.error('Location error:', error);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 600000 }
        );
    };

    const handleClearLocation = () => {
        setLocation(null);
        if (onSetLocation) {
            onSetLocation(null);
        }
    };

    const clearAllFilters = () => {
        const clearedFilters = {
            search: '',
            category_id: '',
            type_id: '',
            sort: 'newest'
        };
        setSearchFilters(clearedFilters);
        if (onClearFilters) {
            onClearFilters();
        }
        triggerSearch(clearedFilters);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearchSubmit(e);
        }
    };

    return (
        <div
            className={`search-stores ${className}`}>
            <div className="search-stores-header">
                <form onSubmit={handleSearchSubmit} className="search-stores-form">
                    <div className="search-stores-input-wrapper">
                        <FaSearch className="search-stores-icon" />
                        <input
                            type="text"
                            name="search"
                            value={searchFilters.search}
                            onChange={handleSearchInputChange}
                            onKeyPress={handleKeyPress}
                            placeholder={placeholder}
                            className="search-stores-input"
                        />
                        {searchFilters.search && (
                            <button
                                type="button"
                                className="clear-input"
                                onClick={() => {
                                    setSearchFilters(prev => ({ ...prev, search: '' }));
                                    triggerSearch({ ...searchFilters, search: '' });
                                }}
                            >
                                <FaTimes />
                            </button>
                        )}
                    </div>

                    <div className="search-stores-filters">
                        {enableCategoryFilter && (
                            <div className="filter-item">
                                <label className="filter-label">
                                    <FaFolder className="filter-icon" />
                                    Type Category
                                </label>
                                <CustomSelect
                                    name="category_id"
                                    value={searchFilters.category_id}
                                    onChange={handleFilterChange}
                                    className="search-stores-select"
                                    data={storeCategories}
                                    placeholder="Select Category"
                                    optionLabel={(category) => category.name}
                                    optionValue={(category) => category.id}
                                />
                            </div>
                        )}

                        {enableTypeFilter && (
                            <div className="filter-item">
                                <label className="filter-label">
                                    <FaStore className="filter-icon" />
                                    Store Type
                                </label>
                                <StoreTypeSelect
                                    name="type_id"
                                    value={searchFilters.type_id}
                                    onChange={handleFilterChange}
                                    className="search-stores-select"
                                    showCounts={true}
                                    placeholder="Select Store Type"
                                    categoryFilter={searchFilters.category_id}
                                    setCategories={setStoreCategories}
                                    isClearable
                                />
                            </div>
                        )}

                        {enableOrderFilter && (
                            <div className="filter-item">
                                <label className="filter-label">
                                    <FaArrowCircleDown className="filter-icon" />
                                    Sort Type
                                </label>
                                <select
                                    name="sort"
                                    value={searchFilters.sort}
                                    onChange={handleFilterChange}
                                    className="search-stores-select"
                                >
                                    <option value="newest">Newest</option>
                                    <option value="rating">Highest Rated</option>
                                    <option value="views">Most Viewed</option>
                                    <option value="oldest">Oldest</option>
                                </select>
                            </div>
                        )}

                        {enableDistanceFilter && (
                            <>
                                <div className="search-stores-location-wrapper">
                                    {/* Distance Filter */}
                                    <div className="filter-item">
                                        <label className="filter-label">
                                            <FaRuler className="filter-icon" />
                                            Distance
                                        </label>
                                        {location ? (
                                            <select
                                                name="radius"
                                                value={searchFilters.radius}
                                                onChange={handleFilterChange}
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
                                            <div className="">
                                                <button
                                                    type="button"
                                                    onClick={handleGetLocation}
                                                    className={`placeholder-icon search-stores-location-btn ${location ? 'active' : ''}`}
                                                    disabled={isLocating}
                                                    title={location ? 'Location set' : 'Get current location'}
                                                >
                                                    <FaLocationArrow className={`placeholder-icon ${isLocating ? 'spinning' : ''}`} />
                                                </button>
                                                <span> Enable location</span>
                                            </div>
                                        )}
                                    </div>
                                    {location && (
                                        <button
                                            type="button"
                                            onClick={handleClearLocation}
                                            className="search-stores-location-clear"
                                            title="Clear location"
                                        >
                                            <FaTimes />
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                        {/* Results Count */}
                        <div className="filter-item results-count">
                            <span className="count-number">{stores.length}</span>
                            <span className="count-label">stores found</span>
                            {location && (
                                <span className="count-radius">within {searchFilters.radius} km</span>
                            )}
                        </div>
                    </div>

                    <div className="search-stores-actions">
                        <button disabled={!enableSearch} type="submit" className={`search-stores-submit ${enableSearch ? "" : "btn-secondary"}`}>
                            <FaSearch /> Search
                        </button>

                        {enableAdding && isAuthenticated && (
                            <button className="search-stores-create-btn"
                                onClick={
                                    () => onAdd({
                                        lat: location?.lat,
                                        lng: location?.lng
                                    })}>
                                <FaPlus /> Add
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {location && enableDistanceFilter && (
                <div className="search-stores-location-info">
                    <span>📍 Searching near your location
                        {" ( "} {location?.lat} {", "} {location?.lng} {" ) "}
                    </span>
                    <button onClick={handleClearLocation} className="search-stores-location-clear-text">
                        Clear
                    </button>
                </div>
            )}

        </div>
    );
}