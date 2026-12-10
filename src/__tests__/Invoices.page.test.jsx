import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ModulePage from '../modules/invoices/ModulePage';

vi.mock('../hooks/useModules', () => ({
  default: () => ({
    activeStore: { id: 1, name: 'Shop A', type_slug: 'boutique' },
    loading: false,
  }),
}));

vi.mock('../services/requests/Invoices', () => ({
  listInvoicesRequest: ({ setData }) => setData([]),
  createInvoiceRequest: vi.fn(),
  updateInvoiceRequest: vi.fn(),
  deleteInvoiceRequest: vi.fn(),
  listInvoiceItemsRequest: ({ setData }) => setData([]),
  createInvoiceItemRequest: vi.fn(),
  updateInvoiceItemRequest: vi.fn(),
  deleteInvoiceItemRequest: vi.fn(),
}));

describe('Invoices ModulePage', () => {
  it('renders the active store name in the title', () => {
    render(<ModulePage />);
    expect(screen.getByText(/Invoices — Shop A/)).toBeInTheDocument();
  });

  it('shows empty state when no invoices', () => {
    render(<ModulePage />);
    expect(screen.getByText(/No invoices yet/)).toBeInTheDocument();
  });
});