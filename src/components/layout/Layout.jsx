import React from 'react';

export default function Layout({ children }) {
  return (
    <main className="main-content">
      <div className="container">
        {children}
      </div>
    </main>
  );
}