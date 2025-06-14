import React from 'react';

import { useState } from 'react';

export default function StoreFilters({ onFilter }) {
  const [filters, setFilters] = useState({
    category: '',
    searchQuery: '',
    radius: 5, // miles
    sortBy: 'distance'
  });

  const categories = ['clothing', 'electronics', 'food', 'home'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter(filters);
  };

  return (
    <div className="filters-container">
      <form onSubmit={handleSubmit}>
        <div className="filter-group">
          <label>Search</label>
          <input
            type="text"
            name="searchQuery"
            value={filters.searchQuery}
            onChange={handleChange}
            placeholder="Store name or product..."
          />
        </div>

        <div className="filter-group">
          <label>Category</label>
          <select name="category" value={filters.category} onChange={handleChange}>
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Within {filters.radius} miles</label>
          <input
            type="range"
            name="radius"
            min="1"
            max="25"
            value={filters.radius}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="apply-filters-btn">
          Apply Filters
        </button>
      </form>
    </div>
  );
}