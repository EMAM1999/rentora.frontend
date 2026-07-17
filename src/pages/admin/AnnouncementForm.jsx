import { useState } from "react";
import { formatDate } from "../../utils/helpers";

export function AnnouncementForm({ initialData, onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        content: initialData?.content || '',
        type: initialData?.type || 'announcement',
        image_url: initialData?.image_url || '',
        link_url: initialData?.link_url || '',
        target_audience: initialData?.target_audience || 'all',
        is_featured: initialData?.is_featured || false,
        start_date: formatDate(initialData?.start_date),
        end_date: formatDate(initialData?.end_date),
        display_order: initialData?.display_order || 0,
        is_active: initialData?.is_active !== undefined ? initialData.is_active : true
    });
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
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
                <label>Title *</label>
                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-group">
                <label>Content *</label>
                <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    rows="4"
                    required
                />
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Type</label>
                    <select
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                    >
                        <option value="announcement">Announcement</option>
                        <option value="ad">Ad</option>
                        <option value="promotion">Promotion</option>
                        <option value="alert">Alert</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Target Audience</label>
                    <select
                        name="target_audience"
                        value={formData.target_audience}
                        onChange={handleChange}
                    >
                        <option value="all">All Users</option>
                        <option value="guests">Guests Only</option>
                        <option value="registered">Registered Users Only</option>
                    </select>
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Image URL</label>
                    <input
                        type="url"
                        name="image_url"
                        value={formData.image_url}
                        onChange={handleChange}
                        placeholder="https://example.com/image.jpg"
                    />
                </div>
                <div className="form-group">
                    <label>Link URL</label>
                    <input
                        // type="url"
                        name="link_url"
                        value={formData.link_url}
                        onChange={handleChange}
                        placeholder="https://example.com"
                    />
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Start Date</label>
                    <input
                        key="start_date"
                        type="datetime-local"
                        name="start_date"
                        value={formatDate(formData.start_date)}
                        onChange={(e) => {
                            const { name, value } = e.target;
                            setFormData({
                                ...formData,
                                [name]: formatDate(value)
                            });
                        }}
                    />
                </div>
                <div className="form-group">
                    <label>End Date</label>
                    <input
                        key="end_date"
                        type="datetime-local"
                        name="end_date"
                        value={formatDate(formData.end_date)}
                        onChange={(e) => {
                            const { name, value } = e.target;
                            setFormData({
                                ...formData,
                                [name]: formatDate(value)
                            });
                        }}
                    />
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Display Order</label>
                    <input
                        type="number"
                        name="display_order"
                        value={formData.display_order}
                        onChange={handleChange}
                        min="0"
                    />
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                            type="checkbox"
                            name="is_featured"
                            checked={formData.is_featured}
                            onChange={handleChange}
                        />
                        Featured
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                            type="checkbox"
                            name="is_active"
                            checked={formData.is_active}
                            onChange={handleChange}
                        />
                        Active
                    </label>
                </div>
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