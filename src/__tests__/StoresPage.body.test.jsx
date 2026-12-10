import { describe, it, expect, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StoresPage from '../pages/StoresPage/StoresPage';

const getApprovedStoresRequest = vi.fn();
vi.mock('../services/requests/stores', () => ({
  getApprovedStoresRequest: (args) => getApprovedStoresRequest(args),
}));

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: false }),
}));

vi.mock('../components/common/Announcements', () => ({ default: () => null }));
vi.mock('../components/ui/SearchStores',   () => ({ default: () => null }));
vi.mock('../components/common/StoreCard',  () => ({ default: () => null }));
vi.mock('../components/ui/LoadingSpinner', () => ({ default: () => null }));

describe('StoresPage body', () => {
  it('sends a plain JSON object as body (not URLSearchParams)', async () => {
    render(<MemoryRouter><StoresPage /></MemoryRouter>);
    await waitFor(() => expect(getApprovedStoresRequest).toHaveBeenCalled());
    const args = getApprovedStoresRequest.mock.calls[0][0];
    expect(args.body).toBeTypeOf('object');
    expect(args.body instanceof URLSearchParams).toBe(false);
    expect(args.body).toMatchObject({ limit: 12, page: 1 });
  });
});