import React from 'react';

export default function LoadingSpinner({ size = 'md' }) {
  return (
    // <div className={`spinner-container spinner-${size}`}>
    //   <div className="spinner-circle"></div>
    //   <p className="spinner-text">Loading...</p>
    // </div>
    <div className="loading">
      <div className="loading-spinner">
        <div className="brand-loading">RENTORA</div>
        <div className="spinner"></div>
        <p>EVERY STORE, ANYTIME, ANYWHERE</p>
        <div className="progress-container">
          <div className="progress-bar"></div>
        </div>
      </div>
    </div>
  );
}