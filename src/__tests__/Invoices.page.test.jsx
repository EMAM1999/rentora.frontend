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
  listInvoicesRequest: ({ setData }) => setData([
    { id: 1, customerName: 'Acme', status: 'paid', issuedAt: Date.now() },
    { id: 2, customerName: 'Beta', status: 'draft', issuedAt: Date.now() },
  ]),
  createInvoiceRequest: vi.fn(),
  updateInvoiceRequest: vi.fn(),
  deleteInvoiceRequest: vi.fn(),
  listInvoiceItemsRequest: ({ setData }) => setData([]),
  createInvoiceItemRequest: vi.fn(),
  updateInvoiceItemRequest: vi.fn(),
  deleteInvoiceItemRequest: vi.fn(),
}));

describe('Invoices ModulePage (post-rewrite)', () => {
  it('renders the store name in the title', () => {
    render(<ModulePage />);
    expect(screen.getByText(/Invoices — Shop A/)).toBeInTheDocument();
  });

  it('renders status as a module badge, not raw text', () => {
    const { container } = render(<ModulePage />);
    const paidBadge = container.querySelector('.module-badge--paid');
    const draftBadge = container.querySelector('.module-badge--draft');
    expect(paidBadge).not.toBeNull();
    expect(draftBadge).not.toBeNull();
  });

  it('wraps the table in a scroll container', () => {
    const { container } = render(<ModulePage />);
    expect(container.querySelector('.module-table__scroll')).not.toBeNull();
  });
});