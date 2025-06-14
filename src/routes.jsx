import React from 'react'

import { Suspense } from 'react';
import { Routes } from 'react-router-dom';
import LoadingSpinner from './components/ui/LoadingSpinner';
import { ProjectRoutes } from './routes/index';
import { Navbar } from './components/common/Navbar';

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Navbar />
      <Routes>
        {ProjectRoutes()}
      </Routes>
    </Suspense>
  );
}