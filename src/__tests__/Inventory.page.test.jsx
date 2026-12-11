import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ModulePage from '../modules/inventory/ModulePage';

vi.mock('../hooks/useModules', () => ({
    default: () => ({
        activeStore: { id: 1, name: 'Shop A', type_slug: 'boutique' },
        loading: false,
    }),
}));

const rows = [
    { id: 1, name: 'Widget', sku: 'W-1', category: 'Tools', price: 10, stock: 5 },
];

vi.mock('../services/requests/Inventory', () => ({
    listInventoryItemsRequest: ({ setData }) => setData(rows),
    createInventoryItemRequest: vi.fn(),
    updateInventoryItemRequest: vi.fn(),
    deleteInventoryItemRequest: vi.fn(),
}));

describe('Inventory ModulePage (post-rewrite)', () => {
    it('does not call window.confirm when deleting', () => {
        const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
        render(<ModulePage />);
        // The delete button is inside the table; hover interaction not needed for test.
        // Locate by aria-label
        const delBtn = screen.getByTitle('Delete item');
        fireEvent.click(delBtn);
        fireEvent.click(delBtn);
        expect(confirmSpy).not.toHaveBeenCalled();
        confirmSpy.mockRestore();
    });

    it('renders the store name in the title', () => {
        render(<ModulePage />);
        expect(screen.getByText(/Inventory — Shop A/)).toBeInTheDocument();
    });

    it('renders existing rows in the module table', () => {
        render(<ModulePage />);
        expect(screen.getByText('Widget')).toBeInTheDocument();
    });
});