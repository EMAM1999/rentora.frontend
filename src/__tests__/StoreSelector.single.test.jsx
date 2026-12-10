import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import StoreSelector from '../components/common/StoreSelector';

vi.mock('../hooks/useActiveStore', () => ({
    useActiveStore: () => ({
        stores: [{ id: 1, name: 'Only Store', type_name: 'Clinic' }],
        activeStore: { id: 1, name: 'Only Store', type_name: 'Clinic' },
        setActiveStore: vi.fn(),
    }),
}));

describe('StoreSelector — single store', () => {
    it('renders nothing with fewer than 2 stores', () => {
        const { container } = render(<StoreSelector />);
        expect(container.firstChild).toBeNull();
    });
});