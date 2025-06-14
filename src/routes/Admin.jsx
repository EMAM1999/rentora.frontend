import React from "react";

import { Route } from 'react-router-dom';
import AuthWrapper from '../components/auth/AuthWrapper';
import { lazy } from 'react';

const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));

export const AdminRoute = () =>
    <>
        <Route path="/admin/*" element={
            <AuthWrapper requiredRole="admin">
                <AdminDashboard />
            </AuthWrapper>
        } />
    </>

