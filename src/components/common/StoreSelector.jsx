import React from 'react';
import { FaStore, FaChevronDown } from 'react-icons/fa';
import { useActiveStore } from '../../hooks/useActiveStore';

export default function StoreSelector() {
  const { stores, activeStore, setActiveStore } = useActiveStore();

  if (!stores || stores.length < 2) return null;

  return (
    <div className="dropdown-container">
      <button className="navbar-user navbar-dropdown-btn" type="button">
        <FaStore />
        <span className="navbar-username">{activeStore?.name || 'Select store'}</span>
        <FaChevronDown className="dropdown-icon" />
      </button>
      <div className="navbar-dropdown-menu navbar-dropdown-menu-right">
        {stores.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`navbar-dropdown-item ${String(s.id) === String(activeStore?.id) ? 'navbar-link-active' : ''}`}
            onClick={() => setActiveStore(s.id)}
          >
            {s.name}
            <small style={{ marginInlineStart: 6, opacity: 0.6 }}>({s.type_name})</small>
          </button>
        ))}
      </div>
    </div>
  );
}