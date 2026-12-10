import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage/DashboardPage';

vi.mock('../contexts/AuthContext', () => ({
    useAuth: () => ({ user: { id: 1, full_name: 'Test' } }),
}));

vi.mock('../services/requests/stores', () => ({
    getMyStoresRequest: ({ onSuccess }) => {
        onSuccess({
            stores: [{
                id: 1, name: 'My Clinic', type_name: 'Clinic', type_slug: 'clinic',
                is_active: 1, is_approved: 1, view_count: 0, rating_avg: 0, rating_count: 0,
            }],
        });
    },
}));

describe('DashboardPage', () => {
    it('renders the store type from type_name', () => {
        render(
            <MemoryRouter>
                <DashboardPage />
            </MemoryRouter>
        );
        expect(screen.getByText('Clinic')).toBeInTheDocument();
    });

    it('does not render an empty type when store_type is missing', () => {
        render(
            <MemoryRouter>
                <DashboardPage />
            </MemoryRouter>
        );
        const el = screen.getByText('Clinic');
        expect(el.textContent.trim()).not.toBe('');
    });
});