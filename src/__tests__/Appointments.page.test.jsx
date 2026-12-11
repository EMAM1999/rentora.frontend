import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ModulePage from '../modules/appointments/ModulePage';

vi.mock('../hooks/useModules', () => ({
    default: () => ({
        activeStore: { id: 1, name: 'Clinic A', type_slug: 'clinic' },
        loading: false,
    }),
}));

vi.mock('../services/requests/Appointments', () => ({
    listAppointmentsRequest: ({ setData }) => setData([]),
    createAppointmentRequest: vi.fn(),
    updateAppointmentRequest: vi.fn(),
    deleteAppointmentRequest: vi.fn(),
}));

describe('Appointments ModulePage', () => {
    it('renders the active store name in the title', () => {
        render(<ModulePage />);
        expect(screen.getByText(/Appointments — Clinic A/)).toBeInTheDocument();
    });

    it('shows empty state when no appointments', () => {
        render(<ModulePage />);
        expect(screen.getByText(/No appointments yet/)).toBeInTheDocument();
    });

    it('renders the form fields', () => {
        render(<ModulePage />);
        expect(screen.getByText(/Patient name/)).toBeInTheDocument();
        expect(screen.getByText(/Date & time/)).toBeInTheDocument();
    });
});