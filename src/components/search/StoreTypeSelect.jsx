import React, { useState, useEffect } from 'react';
import api from '../../services/xapi';

export default function StoreTypeSelect({
    value,
    onChange,
    className = "stores-select",
    categoryFilter = null,
    showCounts = false,
    placeholder = "All Types",
    ...params
}) {
    const [storeTypes, setStoreTypes] = useState([]);
    const [storeCategories, setStoreCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStoreData();
    }, []);

    const fetchStoreData = async () => {
        try {
            setLoading(true);
            // Fetch both types and categories
            const typesResponse = await api.get('/stores/types');

            setStoreTypes(typesResponse.data.types || []);
            setStoreCategories(typesResponse.data.categories || []);
        } catch (error) {
            console.error('Failed to fetch store data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Get filtered types based on category filter
    const getFilteredTypes = () => {
        if (!categoryFilter) {
            return storeTypes;
        }
        return storeTypes.filter(type =>
            type.category_name?.toLowerCase() == `${categoryFilter}`.toLowerCase() ||
            type.category_id == categoryFilter
        );
    };

    // Group types by category
    const getGroupedTypes = () => {
        const filteredTypes = getFilteredTypes();
        const grouped = {};

        filteredTypes.forEach(type => {
            const categoryId = type.category_id;
            const categoryName = type.category_name || 'Uncategorized';
            const categoryIcon = type.category_icon || '📁';

            if (!grouped[categoryId]) {
                grouped[categoryId] = {
                    id: categoryId,
                    name: categoryName,
                    icon: categoryIcon,
                    types: []
                };
            }
            grouped[categoryId].types.push(type);
        });

        return Object.values(grouped);
    };

    // If category filter is provided, show flat list
    if (categoryFilter) {
        const filteredTypes = getFilteredTypes();
        return (
            <select
                name="type"
                value={value}
                onChange={onChange}
                className={className}
                disabled={loading}
            >
                <option value="">{placeholder}</option>
                {filteredTypes.map((type) => (
                    <option key={type.id || type.store_type} value={type.id || type.store_type}>
                        {type.name}
                        {showCounts && type.store_count > 0 && ` (${type.store_count})`}
                    </option>
                ))}
            </select>
        );
    }

    // Show grouped by categories
    const groupedData = getGroupedTypes();

    return (
        <select
            name="type"
            value={value}
            onChange={onChange}
            className={className}
            disabled={loading}
            {...params}
        >
            <option value="">{placeholder}</option>
            {groupedData.map(category => (
                <optgroup key={category.id} label={`${category.icon} ${category.name}`}>
                    {category.types.map(type => (
                        <option key={type.id || type.store_type} value={type.id || type.store_type}>
                            {type.name}
                            {showCounts && type.store_count > 0 && ` (${type.store_count})`}
                        </option>
                    ))}
                </optgroup>
            ))}
        </select>
    );
}