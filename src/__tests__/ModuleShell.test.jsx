import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ModuleShell from '../components/modules/ModuleShell';

describe('ModuleShell', () => {
  it('renders the title and children', () => {
    render(
      <MemoryRouter>
        <ModuleShell title="Inventory">
          <p>content here</p>
        </ModuleShell>
      </MemoryRouter>
    );
    expect(screen.getByText('Inventory')).toBeInTheDocument();
    expect(screen.getByText('content here')).toBeInTheDocument();
  });

  it('renders a back link when backTo is provided', () => {
    render(
      <MemoryRouter>
        <ModuleShell title="X" backTo="/dashboard">body</ModuleShell>
      </MemoryRouter>
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/dashboard');
  });

  it('renders a loading indicator when loading is true', () => {
    render(
      <MemoryRouter>
        <ModuleShell title="X" loading>body</ModuleShell>
      </MemoryRouter>
    );
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('does not render the back link without backTo', () => {
    render(
      <MemoryRouter>
        <ModuleShell title="X">body</ModuleShell>
      </MemoryRouter>
    );
    expect(screen.queryByRole('link')).toBeNull();
  });
});