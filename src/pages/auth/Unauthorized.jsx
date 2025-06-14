import React from 'react';
import { Link } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold mb-4">401 - Unauthorized</h1>
      <p className="text-xl mb-6">You need to login to access this page</p>
      <Link
        to="/login"
        className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
      >
        Go to Login
      </Link>
    </div>
  );
}