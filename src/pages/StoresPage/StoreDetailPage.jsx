import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe,
  FaClock, FaArrowLeft, FaComments, FaChartLine,
  FaEdit, FaTrash, FaPlus
} from 'react-icons/fa';
// import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';
import Announcements from '../../components/common/Announcements';
import { deleteStoreRequest, getApprovedStoresRequest, getStoreAvailableServicesRequest, getStoreRequest, postReviewRequest, postServiceRequest } from '../../services/requests/stores';

export default function StoreDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({
    rating: 5,
    title: '',
    comment: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [storeServices, setStoreServices] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [showServiceModal, setShowServiceModal] = useState(false);

  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    setIsOwner(user?.id != null && user?.id === store?.owner_user_id);
  }, [user, store]);


  useEffect(() => {
    if (store && isOwner) {
      fetchStoreServices();
    }
  }, [store]);

  useEffect(() => {
    fetchStoreDetails();
  }, [id]);

  const fetchStoreServices = async () => {
    try {
      getStoreAvailableServicesRequest({
        id: id,
        setIsLoading: setLoading,
        onSuccess: (data) => {
          setAvailableServices(data.services || []);
        }
      })

    } catch (error) {
      console.error('Failed to fetch services:', error);
    }
  };

  const handlePurchaseService = async (serviceId) => {
    postServiceRequest({
      id,
      params: { service_id: serviceId },
      onSuccess: (_) => {
        fetchStoreServices();
      }
    })
  };

  const fetchStoreDetails = async () => {
    getStoreRequest({
      id,
      setIsLoading: setLoading,
      onSuccess: (data) => {
        setStore(data.store);
      },
      onFailure: (error) => {
        console.error('Failed to fetch store:', error)
        navigate('/stores');
      }
    })
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    postReviewRequest({
      id,
      params: reviewData,
      setIsLoading: setSubmitting,
      onSuccess: (_) => {
        setShowReviewForm(false);
        setReviewData({ rating: 5, title: '', comment: '' });;
        fetchStoreDetails();
      }
    });
  };

  const handleDeleteStore = async () => {
    if (!confirm('Are you sure you want to delete this store?')) return;
    deleteStoreRequest({
      id,
      onSuccess: () => {
        navigate('/dashboard');
      }
    })
  };

  if (loading) return <LoadingSpinner />;
  if (!store) return null;


  return (
    <div className="store-detail">
      <button onClick={() => navigate(-1)} className="store-detail-back">
        <FaArrowLeft /> Back
      </button>

      <div className="store-detail-grid">
        {/* Main Content */}
        <div className="store-detail-main">
          <div className="store-detail-card">
            <div className="store-detail-image">
              {store.images && store.images.length > 0 ? (
                <img src={store.images[0]?.image_url} alt={store.name} />
              ) : (
                <div className="store-detail-image-placeholder">
                  {store.name}
                </div>
              )}

              {isOwner && (
                <div className="store-detail-actions">
                  <Link to={`/edit-store/${id}`} className="store-detail-action-btn">
                    <FaEdit className="text-blue-600" />
                  </Link>
                  <button onClick={handleDeleteStore} className="store-detail-action-btn">
                    <FaTrash className="text-red-600" />
                  </button>
                </div>
              )}
            </div>

            <div className="store-detail-content">
              <div className="store-detail-header">
                <div>
                  <h1 className="store-detail-name">{store.name}</h1>
                  <p className="store-detail-type">{store.type_name} ({store.category_name})</p>
                </div>
                {store.rating_avg > 0 && (
                  <div className="store-detail-rating">
                    <FaStar />
                    <span className="store-detail-rating-value">{store.rating_avg}</span>
                    <span className="store-detail-rating-count">({store.rating_count})</span>
                  </div>
                )}
              </div>

              <p className="store-detail-description">{store.description}</p>

              <div className="store-detail-info-grid">
                <div className="store-detail-info-item">
                  <FaMapMarkerAlt className="store-detail-info-icon" />
                  <div>
                    <p className="store-detail-info-label">Address</p>
                    <p className="store-detail-info-value">{store.address}</p>
                  </div>
                </div>

                {store.contact_phone && (
                  <div className="store-detail-info-item">
                    <FaPhone className="store-detail-info-icon" />
                    <div>
                      <p className="store-detail-info-label">Phone</p>
                      <p className="store-detail-info-value">{store.contact_phone}</p>
                    </div>
                  </div>
                )}

                {store.contact_email && (
                  <div className="store-detail-info-item">
                    <FaEnvelope className="store-detail-info-icon" />
                    <div>
                      <p className="store-detail-info-label">Email</p>
                      <p className="store-detail-info-value">{store.contact_email}</p>
                    </div>
                  </div>
                )}

                {store.website && (
                  <div className="store-detail-info-item">
                    <FaGlobe className="store-detail-info-icon" />
                    <div>
                      <p className="store-detail-info-label">Website</p>
                      <p className="store-detail-info-value">
                        <a href={store.website} target="_blank" rel="noopener noreferrer">
                          {store.website}
                        </a>
                      </p>
                    </div>
                  </div>
                )}

                {store.working_hours && (
                  <div className="store-detail-info-item" style={{ gridColumn: '1 / -1' }}>
                    <FaClock className="store-detail-info-icon" />
                    <div>
                      <p className="store-detail-info-label">Working Hours</p>
                      <pre className="store-detail-info-value" style={{ whiteSpace: 'pre-wrap', fontSize: '0.75rem' }}>



                        <div className="working-hours-grid">
                          {Object.entries(store.working_hours)
                            .filter(([day, hours]) => hours?.open && hours?.close)
                            .sort(([dayA], [dayB]) => {
                              const days = ['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
                              return days.indexOf(dayA) - days.indexOf(dayB);
                            })
                            .map(([day, hours]) => (
                              <div key={day} className="working-hours-day"                          >
                                <div className="working-hours-header">
                                  <label className="working-hours-day-label">
                                    {day.charAt(0).toUpperCase() + day.slice(1)}
                                  </label>
                                </div>
                                <div className="working-hours-inputs"                           >
                                  <input
                                    type="time"
                                    value={hours?.open}
                                    readOnly={true}
                                    disabled={false}
                                    className="working-hours-time"
                                  />
                                  <span className="working-hours-separator">to</span>
                                  <input
                                    type="time"
                                    value={hours?.close}
                                    readOnly={true}
                                    disabled={false}
                                    className="working-hours-time"
                                  />
                                </div>
                              </div>
                            ))
                          }
                        </div>




                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Services */}
          {store.services && store.services.length > 0 && (
            <div className="store-detail-services">
              <h2 className="store-detail-services-title">Available Services</h2>
              <div className="store-detail-services-grid">
                {store.services.map((service) => (
                  <div key={service.id} className="store-detail-service-item">
                    <h3 className="store-detail-service-name">{service.name}</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>{service.description}</p>
                    {service.price && (
                      <p className="store-detail-service-price">${service.price}/month</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="store-detail-reviews">
            <div className="store-detail-reviews-header">
              <h2 className="store-detail-reviews-title">Reviews</h2>
              {user && !isOwner && (
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="btn btn-primary"
                >
                  <FaPlus /> Write Review
                </button>
              )}
            </div>

            {showReviewForm && (
              <form onSubmit={handleReviewSubmit} className="store-detail-review-form">
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <select
                    value={reviewData.rating}
                    onChange={(e) => setReviewData({ ...reviewData, rating: parseInt(e.target.value) })}
                    className="form-select"
                  >
                    {[5, 4, 3, 2, 1].map(num => (
                      <option key={num} value={num}>{num} Stars</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input
                    type="text"
                    value={reviewData.title}
                    onChange={(e) => setReviewData({ ...reviewData, title: e.target.value })}
                    className="form-input"
                    placeholder="Review title"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Comment</label>
                  <textarea
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                    className="form-textarea"
                    rows="3"
                    placeholder="Write your review..."
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                >
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}

            {store.reviews && store.reviews.length > 0 ? (
              <div>
                {store.reviews.map((review) => (
                  <div key={review.id} className="store-detail-review-item">
                    <div className="store-detail-review-user">
                      <div className="store-detail-review-avatar">
                        {review.user_name?.charAt(0) || 'U'}
                      </div>
                      <span className="store-detail-review-name">{review.user_name}</span>
                      <div className="store-detail-review-stars">
                        {[...Array(5)].map((_, i) => (
                          <FaStar key={i} className={i < review.rating ? 'star-filled' : 'star-empty'} />
                        ))}
                      </div>
                    </div>
                    {review.title && <p className="store-detail-review-title">{review.title}</p>}
                    <p className="store-detail-review-comment">{review.comment}</p>
                    <p className="store-detail-review-date">
                      {new Date(review.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No reviews yet</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="store-detail-sidebar">

          {/* Announcements in sidebar */}
          <Announcements
            showControls={false}
            showDismiss={true}
          />

          <div className="store-detail-sidebar-card">
            {isOwner ? (
              <>
                <h3 className="store-detail-sidebar-title">Store Management</h3>
                <Link to={`/chat/${id}`} className="store-detail-sidebar-link">
                  <FaComments /> View Chat
                </Link>
                <Link to={`/analytics/${id}`} className="store-detail-sidebar-link">
                  <FaChartLine /> View Analytics
                </Link>
                <Link to={`/edit-store/${id}`} className="store-detail-sidebar-link">
                  <FaEdit /> Edit Store
                </Link>

                <hr className="store-detail-sidebar-divider" />

                <div className="store-detail-sidebar-stats">
                  <p>Store Views: {store.view_count || 0}</p>
                  <p>Total Reviews: {store.reviews.length || 0}</p>
                </div>
              </>
            ) : (
              user && (
                <>
                  <h3 className="store-detail-sidebar-title">Connect with Owner</h3>
                  <Link to={`/chat/${id}`} className="store-detail-chat-btn">
                    <FaComments /> Send Message
                  </Link>
                </>
              )
            )}

            {!user && (
              <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
                <Link to="/login">Login</Link> to connect with the store owner
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}