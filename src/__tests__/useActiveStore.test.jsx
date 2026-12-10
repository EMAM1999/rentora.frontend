import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useActiveStore } from '../hooks/useActiveStore';
import { ACTIVE_STORE_KEY } from '../utils/modules';

const mockAuth = { user: { id: 7 }, isAuthenticated: true, token: 'abc' };
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockAuth,
}));

const getMyStoresRequest = vi.fn();
vi.mock('../services/requests/stores', () => ({
  getMyStoresRequest: (args) => getMyStoresRequest(args),
}));

describe('useActiveStore', () => {
  beforeEach(() => {
    localStorage.clear();
    getMyStoresRequest.mockReset();
  });

  it('returns first store when no active_store_id is set', async () => {
    getMyStoresRequest.mockImplementation(({ onSuccess }) => {
      onSuccess({ stores: [
        { id: 1, name: 'A', type_slug: 'clinic' },
        { id: 2, name: 'B', type_slug: 'boutique' },
      ]});
    });

    const { result } = renderHook(() => useActiveStore());
    await waitFor(() => expect(result.current.activeStore?.id).toBe(1));
    expect(result.current.tenantType).toBe('clinic');
  });

  it('honours saved active_store_id', async () => {
    localStorage.setItem(ACTIVE_STORE_KEY, '2');
    getMyStoresRequest.mockImplementation(({ onSuccess }) => {
      onSuccess({ stores: [
        { id: 1, name: 'A', type_slug: 'clinic' },
        { id: 2, name: 'B', type_slug: 'boutique' },
      ]});
    });

    const { result } = renderHook(() => useActiveStore());
    await waitFor(() => expect(result.current.activeStore?.id).toBe(2));
    expect(result.current.tenantType).toBe('boutique');
  });

  it('setActiveStore persists the id', async () => {
    getMyStoresRequest.mockImplementation(({ onSuccess }) => {
      onSuccess({ stores: [{ id: 1, name: 'A', type_slug: 'clinic' }, { id: 2, name: 'B', type_slug: 'boutique' }] });
    });
    const { result } = renderHook(() => useActiveStore());
    await waitFor(() => expect(result.current.activeStore?.id).toBe(1));

    act(() => result.current.setActiveStore(2));
    expect(localStorage.getItem(ACTIVE_STORE_KEY)).toBe('2');
    await waitFor(() => expect(result.current.activeStore?.id).toBe(2));
  });
}); 