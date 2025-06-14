import React from 'react'

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import L from 'leaflet';
import { Link } from 'react-router-dom';


const CustomMarker = ({ children, position, status }) => {
    const status_icon = {
        "active": "marker-icon-active",
        "bending": "marker-icon-bending",
        "unactive": "marker-icon-unactive",
    }
    const icon = L.icon({
        iconUrl: `/assets/images/leaflet/${status_icon[status] ?? "marker-icon"}.png`,
        iconRetinaUrl: `/assets/images/leaflet/${status_icon[status] ?? "marker-icon"}.png`,
        shadowUrl: '/assets/images/leaflet/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });

    return <Marker position={position} icon={icon} >{children}</Marker>;
};


export function MapView() {
    const [stores, setStores] = useState([]);
    // const [center, setCenter] = useState([51.505, -0.09]); // Default center
    const [center, setCenter] = useState([40.7128, -74.0060]); // Default center

    useEffect(() => {
        const loadStores = async () => {
            const data = await api.get('stores');
            setStores(data);
        };
        loadStores();
    }, []);

    return (
        <div className="map-page">
            <div className="map-container">
                <MapContainer center={center} zoom={20} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    {stores.map(store => (
                        <CustomMarker
                            key={store.id}
                            position={[store.location.lat, store.location.lng]}
                            status={store.status}
                        >
                            <Popup>
                                <div className="map-popup">
                                    <h3>{store.name}</h3>
                                    <p>{store.location.address}</p>
                                    <p>{store.description}</p>
                                    <Link to={`/stores/${store.id}`} className="popup-link">
                                        View Store
                                    </Link>
                                </div>
                            </Popup>
                        </CustomMarker>
                    ))}
                </MapContainer>
            </div>
        </div>
    );
}