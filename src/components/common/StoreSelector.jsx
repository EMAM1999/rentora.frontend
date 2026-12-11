import React, { useEffect, useState } from 'react';
import { FaStore, FaChevronDown } from 'react-icons/fa';
import { useActiveStore } from '../../hooks/useActiveStore';

export default function StoreSelector() {
    const { stores, activeStore, setActiveStore } = useActiveStore();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        const onClick = (e) => {
            if (!e.target.closest('.dropdown-container')) setOpen(false);
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('click', onClick);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('click', onClick);
        };
    }, [open]);

    if (!stores || stores.length < 2) return null;

    return (
        <div className="dropdown-container">
            <button
                type="button"
                className={`navbar-user navbar-dropdown-btn ${open ? 'navbar-link-active' : ''}`}
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <FaStore />
                <span className="navbar-username">{activeStore?.name || 'Select store'}</span>
                <FaChevronDown className="dropdown-icon" />
            </button>
            {open && (
                <div className="navbar-dropdown-menu navbar-dropdown-menu-center open" role="listbox">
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
                            <small className="text-xs text-muted"> ({s.type_name})</small>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}