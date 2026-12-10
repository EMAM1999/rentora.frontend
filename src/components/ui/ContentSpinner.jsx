import React from 'react';

export default function ContentSpinner({ label = 'Loading…' }) {
  return (
    <div className="module-loading-inline">
      <div className="spinner-circle" />
      <span>{label}</span>
    </div>
  );
}