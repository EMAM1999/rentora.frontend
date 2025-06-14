import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes';
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

// export default function App() {
//     return (
//       <div className="min-h-screen bg-white">
//         <h1 className="text-3xl font-bold text-center p-8">
//           Rentora App Loaded!
//         </h1>
//       </div>
//     )
//   }