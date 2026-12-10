import React, { useState, useRef, useEffect } from 'react';
import { FaStore, FaChevronDown } from 'react-icons/fa';
import { useActiveStore } from '../../hooks/useActiveStore';

export default function StoreSelector() {
    const { stores, activeStore, setActiveStore } = useActiveStore();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const onClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('click', onClick);
        return () => document.removeEventListener('click', onClick);
    }, []);

    if (!stores || stores.length < 2) return null;

    return (
        <div className="dropdown-container" ref={ref}>
            <button
                className="navbar-user navbar-dropdown-btn"
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <FaStore />
                <span className="navbar-username">{activeStore?.name || 'Select store'}</span>
                <FaChevronDown className="dropdown-icon" />
            </button>
            {open && (
                <div className="navbar-dropdown-menu navbar-dropdown-menu-right" role="listbox">
                    {stores.map((s) => (
                        <button
                            key={s.id}
                            type="button"
                            role="option"
                            aria-selected={String(s.id) === String(activeStore?.id)}
                            className={`navbar-dropdown-item ${String(s.id) === String(activeStore?.id) ? 'navbar-link-active' : ''}`}
                            onClick={() => { setActiveStore(s.id); setOpen(false); }}
                        >
                            {s.name}
                            <small style={{ marginInlineStart: 6, opacity: 0.6 }}>({s.type_name})</small>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}