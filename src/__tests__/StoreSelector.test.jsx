import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import StoreSelector from '../components/common/StoreSelector';

const setActiveStore = vi.fn();

vi.mock('../hooks/useActiveStore', () => ({
    useActiveStore: () => ({
        stores: [
            { id: 1, name: 'Clinic A', type_name: 'Clinic' },
            { id: 2, name: 'Shop B', type_name: 'Boutique' },
        ],
        activeStore: { id: 1, name: 'Clinic A', type_name: 'Clinic' },
        setActiveStore,
    }),
}));

describe('StoreSelector', () => {
    it('shows the active store in the trigger and hides options until clicked', () => {
        render(<StoreSelector />);
        // Trigger shows active store name
        expect(screen.getByText('Clinic A')).toBeInTheDocument();
        // Options are hidden until the trigger is clicked
        expect(screen.queryByText('Shop B')).toBeNull();
    });

    it('lists stores on click and switches on selection', () => {
        render(<StoreSelector />);
        fireEvent.click(screen.getByRole('button', { expanded: false }));
        expect(screen.getByText('Shop B')).toBeInTheDocument();
        fireEvent.click(screen.getByText('Shop B'));
        expect(setActiveStore).toHaveBeenCalledWith(2);
    });
});