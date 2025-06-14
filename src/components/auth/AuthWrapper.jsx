import React from 'react'

import { useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AuthWrapper({ children, requiredRole }) {
    const { currentUser, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading) {
            if (!currentUser) {
                navigate('/login');
            } else if (requiredRole && currentUser.role !== requiredRole) {
                navigate('/unauthorized');
            }
        }
    }, [currentUser, loading, navigate, requiredRole]);

    if (loading) {
        return <div>Loading...</div>;
    }

    return currentUser ? children : null;
}