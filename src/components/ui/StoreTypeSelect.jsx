import React, { useState, useEffect } from 'react';
import api from '../../services/xapi';
import { getStoresTypesRequest } from '../../services/requests/stores';
import { DynamicIcon } from './DynamicIcon';

export function StoreTypeSelect({
    name,
    value,
    onChange,
    className = "stores-select",
    categoryFilter = null,
    showCounts = false,
    placeholder = "All Types",
    isClearable = true,
    isRequired = false,

    setCategories = () => { },
    setTypes = () => { },
    ...params
}) {
    const [storeTypes, setStoreTypes] = useState([]);
    const [storeCategories, setStoreCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchStoreData();
    }, []);

    const fetchStoreData = async () => {
        getStoresTypesRequest(
            {
                setIsLoading: setLoading,
                onSuccess: (data) => {
                    // setStoreTypes([])
                    // setStoreCategories([]);
                    setStoreTypes(data.types || []);
                    setTypes(data.types || []);
                    setStoreCategories(data.categories || []);
                    setCategories(data.categories || []);
                },
                onFailure: (error) =>
                    console.error('Failed to fetch store types:', error?.data?.message)
            }
        )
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
                name={name}
                value={value??""}
                onChange={onChange}
                className={className}
                required={isRequired}
                disabled={loading}
            >
                {isClearable &&
                    <option key="store_selector_all" value="">{placeholder}</option>
                }
                {filteredTypes.map((type) => (
                    <option key={type.id || type.store_type} value={type.id || type.store_type}>
                        {" » "} {type.name}
                        {showCounts && type.store_count > 0 && ` (${"type.store_count"})`}
                    </option>
                ))}
            </select>
        );
    }

    // Show grouped by categories
    const groupedData = getGroupedTypes();

    return (
        <select
            name={name}
            value={value??""}
            onChange={onChange}
            className={className}
            disabled={loading}
            required={isRequired}

            {...params}
        >
            {isClearable &&
                <option key="store_selector_all" value="">{placeholder}</option>
            }
            {groupedData.map(category => (
                <>
                    <optgroup key={category.id} label={`${category.icon} ${category.name}`}>
                        {/* {DynamicIcon({ iconName: category.icon })} */}
                        {category.types.map(type => (
                            <option key={type.id || type.name} value={type.id || type.name}>
                                {type.name}
                                {showCounts && type.store_count > 0 && ` (${type.store_count})`}
                            </option>
                        ))}
                    </optgroup>
                </>
            ))}
        </select>
    );
}