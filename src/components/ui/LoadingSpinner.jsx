import React from 'react';

export default function LoadingSpinner({ size = 'md' }) {
  return (
    <div className={`spinner-container spinner-${size}`}>
      <div className="spinner-circle"></div>
      <p className="spinner-text">Loading...</p>
    </div>
  );
}