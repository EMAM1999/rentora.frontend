import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, full_name: 'Test' },
    isAuthenticated: true,
    isAdmin: false,
    logout: vi.fn(),
  }),
}));

vi.mock('../hooks/useModules', () => ({
  default: () => ({
    modules: [
      { id: 'inventory', label: 'Inventory', route: '/modules/inventory' },
      { id: 'invoices', label: 'Invoices', route: '/modules/invoices' },
    ],
    loading: false,
  }),
}));

vi.mock('../hooks/useActiveStore', () => ({
  useActiveStore: () => ({
    stores: [],
    activeStore: null,
    tenantType: null,
    setActiveStore: vi.fn(),
  }),
}));

import { Navbar } from '../components/common/Navbar';

const getDesktopModulesButton = () => {
  const container = document.querySelector('.navbar-user-section');
  return within(container).getByRole('button', { name: /Modules/i });
};

const getDesktopModulesMenu = () => {
  const container = document.querySelector('.navbar-user-section');
  return container.querySelector('.navbar-dropdown-menu');
};

describe('Navbar ModulesMenu (desktop)', () => {
  it('opens the dropdown and applies the .open class', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);

    const btn = getDesktopModulesButton();
    expect(btn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');

    const menu = getDesktopModulesMenu();
    expect(menu).not.toBeNull();
    expect(menu).toHaveClass('open');

    // Use `within` so we don't match the mobile instance
    expect(within(menu).getByText('Inventory')).toBeInTheDocument();
    expect(within(menu).getByText('Invoices')).toBeInTheDocument();
  });

  it('closes on Escape', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);

    fireEvent.click(getDesktopModulesButton());
    expect(getDesktopModulesMenu()).not.toBeNull();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(getDesktopModulesMenu()).toBeNull();
  });

  it('closes when clicking outside', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);

    fireEvent.click(getDesktopModulesButton());
    expect(getDesktopModulesMenu()).not.toBeNull();

    fireEvent.click(document.body);
    expect(getDesktopModulesMenu()).toBeNull();
  });

  it('mobile drawer also lists modules (separate instance)', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);

    const mobileMenu = document.querySelector('.navbar-mobile-content');
    expect(within(mobileMenu).getByText('Inventory')).toBeInTheDocument();
    expect(within(mobileMenu).getByText('Invoices')).toBeInTheDocument();
  });
});