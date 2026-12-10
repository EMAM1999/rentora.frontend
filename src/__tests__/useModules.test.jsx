import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import useModules from '../hooks/useModules';

vi.mock('../hooks/index', () => ({
    useConfigs: () => ({
        configs: {
            modules: {
                inventory: { label: 'Inventory', typeSlugs: ['clinic'], route: '/modules/inventory', default: true },
                students: { label: 'Students', typeSlugs: ['school'], route: '/modules/students', default: true },
            },
        },
        loading: false,
    }),
}));

vi.mock('../hooks/useActiveStore', () => ({
    useActiveStore: () => ({
        activeStore: { id: 1, type_slug: 'clinic' },
        tenantType: 'clinic',
        loading: false,
    }),
}));

describe('useModules', () => {
    beforeEach(() => localStorage.clear());

    it('returns modules matching tenantType', async () => {
        const { result } = renderHook(() => useModules());
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.modules.map((m) => m.id)).toEqual(['inventory']);
    });

    it('toggleModule flips prefs and hides module', async () => {
        const { result } = renderHook(() => useModules());
        await waitFor(() => expect(result.current.modules.length).toBe(1));
        act(() => result.current.toggleModule('inventory'));
        await waitFor(() => expect(result.current.modules.length).toBe(0));
        act(() => result.current.toggleModule('inventory'));
        await waitFor(() => expect(result.current.modules.length).toBe(1));
    });
});