import { useState, useEffect } from 'react';

let cachedConfigs = null;

export default function useLanguage() {
    const [configs, setConfigs] = useState(cachedConfigs);
    const [loading, setLoading] = useState(!cachedConfigs);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (cachedConfigs) return;

        const fetchConfigs = async () => {
            try {
                const response = await fetch('/configs.json?v=' + Date.now()); // Cache busting
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                const data = await response.json();
                cachedConfigs = data;
                setConfigs(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchConfigs();
    }, []);

    return { configs, loading, error };
}