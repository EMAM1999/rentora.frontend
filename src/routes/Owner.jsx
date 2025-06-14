import React from "react";

import { Route } from "react-router-dom";
import AuthWrapper from "../components/auth/AuthWrapper";
import OwnerStore from "../pages/owner/Store";

export const OwnerRoute = () =>
    <>
        <Route path="/owner/*" element={
            <AuthWrapper requiredRole="owner">
                <OwnerStore />
            </AuthWrapper>
        } />
    </>