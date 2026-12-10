import React from 'react';
import { Suspense, lazy } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import LoadingSpinner from './components/ui/LoadingSpinner';
import { Navbar } from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';
import { Footer } from './components/common/Footer';
import AuthPage from './pages/auth/AuthPage';
import useModules from './hooks/useModules';
import ContentSpinner from './components/ui/ContentSpinner';

// Lazy load pages
const HomePage = lazy(() => import('./pages/HomePage/HomePage'));
const StoresPage = lazy(() => import('./pages/StoresPage/StoresPage'));
const StoreDetailPage = lazy(() => import('./pages/StoresPage/StoreDetailPage'));
const CreateStorePage = lazy(() => import('./pages/StoresPage/CreateStorePage'));
const EditStorePage = lazy(() => import('./pages/StoresPage/EditStorePage'));
const LoginPage = lazy(() => import('./pages/LoginPage/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage/ProfilePage'));
const ChatPage = lazy(() => import('./pages/ChatPage/ChatPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage/AnalyticsPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage/ServicesPage'));
const MapPage = lazy(() => import('./pages/MapPage/MapPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage/NotFoundPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

export function AppRoutes() {
  const { modules: enabledModules } = useModules();
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* Route without Navbar/Layout (e.g., Login, Register) */}
        {/* <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} /> */}

        {/* Routes with Navbar and Layout */}
        <Route element={<LayoutWithNavbar />}>
          <Route path="/login" element={<AuthPage tab='login' />} />
          <Route path="/register" element={<AuthPage tab='register' />} />
          <Route path="/map" element={<MapPage />} />
        </Route>

        <Route element={<LayoutWithNavbarAndFooter />}>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/stores/:id" element={<StoreDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/create-store" element={<CreateStorePage />} />
            <Route path="/edit-store/:id" element={<EditStorePage />} />
            <Route path="/chat/:storeId?" element={<ChatPage />} />
            <Route path="/analytics/:storeId?" element={<AnalyticsPage />} />
            {enabledModules.map((mod) => {
              const ModulePage = lazy(() => import(`./modules/${mod.id}/ModulePage.jsx`));
              return (
                <Route
                  key={mod.id}
                  path={mod.route.replace(/^\//, '')}
                  element={
                    <Suspense fallback={<ContentSpinner />}>
                      <ModulePage />
                    </Suspense>
                  }
                />
              );
            })}
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

// Helper component for layout structure
function LayoutWithNavbar() {
  return (
    <div>
      <Navbar />
      <Layout>
        <Outlet />
      </Layout>
    </div>
  );
}
// Helper component for layout structure
function LayoutWithNavbarAndFooter() {
  return (
    <div>
      <Navbar />
      <Layout>
        <Outlet />
      </Layout>
      <Footer />
    </div>
  );
}