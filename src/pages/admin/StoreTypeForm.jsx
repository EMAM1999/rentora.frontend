import React, { useState } from 'react';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { DynamicIcon } from '../../components/ui/DynamicIcon';
import { IconPicker } from 'react-fa-icon-picker-alen';

export function StoreTypeForm({ initialData, categories, onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        category_id: initialData?.category_id || '',
        icon: initialData?.icon || 'FaStore',
        description: initialData?.description || ''
    });
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleIconChange = (iconValue) => {
        console.log(iconValue);

        setFormData({
            ...formData,
            icon: iconValue
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        console.log(formData);
        await onSubmit(formData);
        setSubmitting(false);
    };

    return (
        <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-group">
                <label>Type Name *</label>
                <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Restaurant, Store, etc."
                />
            </div>

            <div className="form-group">
                <label>Category</label>
                <CustomSelect
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    data={categories}
                    placeholder="Select Category"
                    optionLabel={(category) => category.name}
                    optionValue={(category) => category.id}
                />
            </div>

            <div className="form-group">
                <label>Icon</label>
                <div className="icon-picker-wrapper">
                    <div className="selected-icon-preview">
                        <DynamicIcon iconName={formData.icon} />
                        <span className="selected-icon-name">{formData.icon}</span>
                    </div>
                    {
                    console.log(formData.icon)}
                    
                    <IconPicker
                        buttonStyles={{ "margin-top": "10px" }}
                        containerStyles={{
                            "position": "fixed",
                            "width": "50%",
                            "left": "25%",
                            "top": "50%",
                            "margin": "55px auto"
                        }}
                        pickerIconStyles={{"color":"var(--primary-800)"}}
                        value={formData.icon}
                        onChange={handleIconChange}
                        placeholder="Search for an icon..."
                        searchPlaceholder="Search icons..."
                        noResultsText="No icons found"
                    />
                </div>
            </div>

            <div className="form-group">
                <label>Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe this store type..."
                />
            </div>

            <div className="form-actions">
                <button type="button" onClick={onCancel} className="btn btn-secondary">
                    Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                    {submitting ? 'Saving...' : initialData ? 'Update' : 'Create'}
                </button>
            </div>


        </form>
    );
}