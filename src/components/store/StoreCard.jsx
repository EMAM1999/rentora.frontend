import React from 'react';
import { Link } from 'react-router-dom';

export default function StoreCard({ store, userLocation }) {
    const calculateDistance = () => {
        if (!userLocation) return null;

        const R = 3958.8; // Earth radius in miles
        const dLat = toRad(store.location?.lat - userLocation?.lat);
        const dLon = toRad(store.location?.lng - userLocation?.lng);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(userLocation?.lat)) * Math.cos(toRad(store.location?.lat)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return (R * c).toFixed(1);
    };

    const toRad = (value) => value * Math.PI / 180;

    return (
        <div className="store-card">
            <div className="store-image">
                <img src={store.image || '/store-placeholder.jpg'} alt={store.name} />
                <span className={`status-badge ${store.status}`}>
                    {store.status}
                </span>
            </div>

            <div className="store-details">
                <h3>{store.name}</h3>
                <p className="store-category">{store.categories.join(', ')}</p>

                {userLocation && (
                    <p className="store-distance">
                        📍 {calculateDistance()} miles away
                    </p>
                )}

                <p className="store-address">
                    {store.location.address}
                </p>

                <Link to={`/stores/${store.id}`} className="view-store-btn">
                    Visit Store
                </Link>
            </div>
        </div>
    );
}