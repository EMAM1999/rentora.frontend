import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaStore } from 'react-icons/fa';

export default function StoreCard({ store }) {
  const {
    id,
    name,
    store_type,
    description,
    address,
    rating_avg,
    rating_count,
    primary_image,
    view_count
  } = store;

  return (
    <Link to={`/stores/${id}`} className="store-card">
      {/* Image */}
      <div className="store-card-image">
        {primary_image ? (
          <img src={primary_image} alt={name} />
        ) : (
          <div className="store-card-image-placeholder">
            <FaStore />
          </div>
        )}

        {/* Rating badge */}
        {rating_avg > 0 && (
          <div className="store-card-badge">
            <FaStar />
            <span>{rating_avg}</span>
            <span style={{ fontWeight: 'normal', opacity: 0.6 }}>
              ({rating_count})
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="store-card-content">
        <h3 className="store-card-title">{name}</h3>
        <p className="store-card-type">{store_type}</p>
        <p className="store-card-description">{description}</p>

        <div className="store-card-footer">
          <div className="store-card-location">
            <FaMapMarkerAlt />
            <span>{address}</span>
          </div>
          {view_count > 0 && (
            <span className="store-card-views">{view_count} views</span>
          )}
        </div>
      </div>
    </Link>
  );
}