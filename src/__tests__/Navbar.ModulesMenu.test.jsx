import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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

describe('Navbar ModulesMenu', () => {
  it('opens the dropdown with the .open class so CSS can show it', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);
    const btn = screen.getByRole('button', { name: /Modules/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    // Menu items become visible
    expect(screen.getByText('Inventory')).toBeInTheDocument();
    expect(screen.getByText('Invoices')).toBeInTheDocument();
    // And the container has the .open class
    const menu = screen.getByText('Inventory').closest('.navbar-dropdown-menu');
    expect(menu).toHaveClass('open');
  });

  it('closes on Escape', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /Modules/i }));
    expect(screen.getByText('Inventory')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByText('Inventory')).toBeNull();
  });

  it('closes when clicking outside', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /Modules/i }));
    fireEvent.click(document.body);
    expect(screen.queryByText('Inventory')).toBeNull();
  });
});