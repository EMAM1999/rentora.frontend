import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import StoreSelector from '../components/common/StoreSelector';

vi.mock('../hooks/useActiveStore', () => {
  const setActiveStore = vi.fn();
  return {
    useActiveStore: () => ({
      stores: [
        { id: 1, name: 'Clinic A', type_name: 'Clinic' },
        { id: 2, name: 'Shop B',   type_name: 'Boutique' },
      ],
      activeStore: { id: 1, name: 'Clinic A', type_name: 'Clinic' },
      setActiveStore,
    }),
  };
});

describe('StoreSelector', () => {
  it('renders nothing with fewer than 2 stores', () => {
    vi.doMock('../hooks/useActiveStore', () => ({
      useActiveStore: () => ({ stores: [{ id: 1 }], activeStore: { id: 1 }, setActiveStore: vi.fn() }),
    }));
    const { container, unmount } = render(<StoreSelector />);
    expect(container.firstChild).toBeNull();
    unmount();
    vi.doUnmock('../hooks/useActiveStore');
  });

  it('shows active store name and lists others', () => {
    render(<StoreSelector />);
    expect(screen.getByText('Clinic A')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Clinic A'));
    expect(screen.getByText('Shop B')).toBeInTheDocument();
  });
});