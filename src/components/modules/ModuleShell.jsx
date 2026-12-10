import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';

/**
 * Shared layout for tenant modules.
 *
 * Props:
 *   title        — string (required)
 *   subtitle     — string
 *   backTo       — string (route) or null
 *   backLabel    — string (default "Back")
 *   actions      — ReactNode (right-aligned header actions)
 *   loading      — bool (shows inline spinner below header)
 *   children     — module body
 */
export default function ModuleShell({
  title,
  subtitle,
  backTo,
  backLabel = 'Back',
  actions,
  loading = false,
  children,
}) {
  return (
    <div className="module-shell">
      {backTo && (
        <Link to={backTo} className="btn btn-secondary module-shell__back">
          <FaArrowLeft /> {backLabel}
        </Link>
      )}

      <header className="module-shell__header">
        <div className="module-shell__header-main">
          <h1 className="module-shell__title">{title}</h1>
          {subtitle && <p className="module-shell__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="module-shell__actions">{actions}</div>}
      </header>

      {loading && (
        <div className="module-loading-inline">
          <div className="spinner-circle" />
          <span>Loading…</span>
        </div>
      )}

      <div className="module-shell__body">{children}</div>
    </div>
  );
}