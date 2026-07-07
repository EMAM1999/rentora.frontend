import React from 'react';

import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';


export function StoreDetail() {
    const { id } = useParams();
    const [store, setStore] = useState(null);
    const [products, setProducts] = useState([]);

    useEffect(() => {
        const loadData = async () => {
            const storeData = await api.getById('stores', parseInt(id));
            const productsData = await api.getProductsByStore(parseInt(id));
            setStore(storeData);
            setProducts(productsData);
        };
        loadData();
    }, [id]);

    if (!store) return <div>Loading...</div>;

    return (
        <div className="store-detail-page">
            {/* Navigation */}

            <div className="store-header">
                <img src={store.image || '/store-placeholder.jpg'} alt={store.name} />
                <div className="store-meta">
                    <h1>{store.name}</h1>
                    <p className="store-address">📍 {store.location.address}</p>
                    <p className="store-description">{store.description}</p>
                </div>
            </div>

            <div className="products-section">
                <h2>Available Products</h2>
                <div className="products-grid">
                    {products.map(product => (
                        <div key={product.id} className="product-card">
                            <img src={product.images[0] || '/product-placeholder.jpg'} alt={product.name} />
                            <h3>{product.name}</h3>
                            <p className="product-price">${product.price.toFixed(2)}</p>
                            <button
                                className="add-to-cart-btn"
                                onClick={() => handleAddToCart(product)}
                            >
                                Add to Cart
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}


const handleAddToCart = (product) => {
    const { currentUser } = useAuth();
    if (!currentUser) {
        navigate('/login?returnUrl=' + encodeURIComponent(window.location.pathname));
        return;
    }
    // Add to cart logic
};