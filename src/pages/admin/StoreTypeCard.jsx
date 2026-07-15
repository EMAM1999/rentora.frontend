import { FaTimes } from 'react-icons/fa';
import { DynamicIcon } from "../../components/ui/DynamicIcon"

export const StoreTypeCard = ({ type, onDelete }) => {
    return (
        <div key={type.id} className="admin-type-card" style={{ position: 'relative' }}>
            <button
                className="admin-type-delete-btn"
                onClick={() => onDelete(type.id)}
                title="Delete this type"
                style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '28px',
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#ef4444',
                    transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                    e.currentTarget.style.transform = 'scale(1.1)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                    e.currentTarget.style.transform = 'scale(1)';
                }}
            >
                <FaTimes size={14} />
            </button>
            <div className="admin-type-icon">
                {type.icon ? <DynamicIcon iconName={type.icon} /> : '🏪'}
            </div>
            <div className="admin-type-info">
                <h4>{type.name}</h4>
                <p>{type.category_name || 'Uncategorized'}</p>
                <span className="admin-type-count">{type.store_count || 0} stores</span>
            </div>
        </div>
    )
}