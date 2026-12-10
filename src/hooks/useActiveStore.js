import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getMyStoresRequest } from '../services/requests/stores';
import { ACTIVE_STORE_KEY, getTenantType } from '../utils/modules';

let cachedStores = null;
let cachedForUserId = null;

export function useActiveStore() {
    const { user, isAuthenticated } = useAuth();
    const [stores, setStores] = useState(cachedForUserId === user?.id ? cachedStores : null);
    const [loading, setLoading] = useState(!stores);
    const [activeStoreId, setActiveStoreId] = useState(
        () => localStorage.getItem(ACTIVE_STORE_KEY) || null
    );

    useEffect(() => {
        if (!isAuthenticated) {
            cachedStores = null;
            cachedForUserId = null;
            setStores([]);
            setLoading(false);
            return;
        }
        if (cachedForUserId === user?.id && cachedStores) {
            setStores(cachedStores);
            setLoading(false);
            return;
        }
        setLoading(true);
        getMyStoresRequest({
            setIsLoading: setLoading,
            onSuccess: (data) => {
                cachedStores = data.stores || [];
                cachedForUserId = user?.id;
                setStores(cachedStores);
            },
            onFailure: () => setStores([]),
        });
    }, [isAuthenticated, user?.id]);

    const activeStore = useMemo(() => {
        if (!stores || !stores.length) return null;
        const saved = stores.find((s) => String(s.id) === String(activeStoreId));
        return saved || stores[0];
    }, [stores, activeStoreId]);

    const setActiveStore = (storeId) => {
        setActiveStoreId(String(storeId));
        localStorage.setItem(ACTIVE_STORE_KEY, String(storeId));
    };

    return {
        stores: stores || [],
        activeStore,
        tenantType: getTenantType(activeStore),
        loading,
        setActiveStore,
    };
}