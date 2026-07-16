import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import MapView from '../../components/map/MapView';

export default function MapPage() {
    const navigate = useNavigate();

    const handleStoreSelect = (storeId) => {
        navigate(`/stores/${storeId}`);
    };

    return (
        <div className="map-page">
            {/* <div className="map-page-header">
                <button
                    className="map-page-back"
                    onClick={() => navigate(-1)}
                >
                    <FaArrowLeft /> Back
                </button>
                <div>
                    <h1 className="map-page-title">Store Map</h1>
                    <p className="map-page-subtitle">
                        Browse stores near you or click on the map to add a new store
                    </p>
                </div>
            </div> */}

            <MapView onStoreSelect={handleStoreSelect} />
        </div>
    );
}