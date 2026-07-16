import React from 'react';

export default function LoadingSpinner({ size = 'md' }) {
  return (
    // <div className={`spinner-container spinner-${size}`}>
    //   <div className="spinner-circle"></div>
    //   <p className="spinner-text">Loading...</p>
    // </div>
    <div class="loading">
      <div class="loading-spinner">
        <div class="brand-loading">RENTORA</div>
        <div class="spinner"></div>
        <p>EVERY STORE, ANYTIME, ANYWHERE</p>
        <div class="progress-container">
          <div class="progress-bar"></div>
        </div>
      </div>
    </div>
  );
}