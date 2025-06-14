import React from 'react';

import api from "../api";

export const searchStores = async (filters, userLocation) => {
    try {
        const response = await api.get('stores', {
            ...filters,
            lat: userLocation?.lat,
            lng: userLocation?.lng
        });

        // Simulate geo-filtering
        if (userLocation && filters.radius) {
            return response.filter(store => {
                const distance = calculateDistance(
                    userLocation.lat,
                    userLocation.lng,
                    store.location.lat,
                    store.location.lng
                );
                return distance <= filters.radius;
            });
        }
        return response;
    } catch (error) {
        console.error('Search failed:', error);
        return [];
    }
};

// Haversine formula for distance calculation
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 3958.8; // Earth radius in miles
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function toRad(value) {
    return value * Math.PI / 180;
}