import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe,
  FaClock, FaArrowLeft, FaComments, FaChartLine,
  FaEdit, FaTrash, FaPlus, FaChevronLeft, FaChevronRight,
  FaImage, FaUpload, FaTimes
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';
import Announcements from '../../components/common/Announcements';
import { getApprovedStoresRequest, getStoreAvailableServicesRequest, getStoreRequest, postReviewRequest, postStoreImageRequest } from '../../services/requests/stores';
import { WeekTimeCards } from '../../components/common/WeekTimeCards';
import { postServiceRequest } from '../../services/requests/Services';
import { deleteStoreRequest } from '../../services/requests/Admin';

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
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showAddImageForm, setShowAddImageForm] = useState(false);
  const [imageData, setImageData] = useState({
    image_url: '',
    caption: '',
    is_primary: false
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);
  const imageFormRef = useRef(null);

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

  // Reset image index when store changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [store?.images]);

  // Handle click outside to close the image form
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (imageFormRef.current && !imageFormRef.current.contains(event.target)) {
        // Check if the click is on the "Add Image" button
        if (event.target.closest('.store-detail-add-image-btn')) {
          return;
        }
        setShowAddImageForm(false);
        setImageData({ image_url: '', caption: '', is_primary: false });
      }
    };

    if (showAddImageForm) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAddImageForm]);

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
      body: { service_id: serviceId },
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
      body: reviewData,
      setIsLoading: setSubmitting,
      onSuccess: (_) => {
        setShowReviewForm(false);
        setReviewData({ rating: 5, title: '', comment: '' });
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

  // Image slider navigation
  const goToPreviousImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? store.images.length - 1 : prevIndex - 1
    );
  };

  const goToNextImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === store.images.length - 1 ? 0 : prevIndex + 1
    );
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  // Handle image upload
  const handleImageUpload = async (e) => {
    e.preventDefault();

    if (!imageData.image_url) {
      toast.error('Please provide an image URL');
      return;
    }

    setUploadingImage(true);

    postStoreImageRequest({
      id: id, 
      body: {
        image_url: imageData.image_url,
        caption: imageData.caption || '',
        is_primary: imageData.is_primary
      },
      setIsLoading: setUploadingImage,
      onSuccess: (data) => {
        toast.success('Image added successfully!');
        setShowAddImageForm(false);
        setImageData({
          image_url: '',
          caption: '',
          is_primary: false
        });
        fetchStoreDetails();
      },
      onFailure: (error) => {
        toast.error('Failed to add image: ' + error.message);
      }
    });
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      toast.info('Please enter the image URL in the field below');
    }
  };

  const closeImageForm = () => {
    setShowAddImageForm(false);
    setImageData({ image_url: '', caption: '', is_primary: false });
  };

  if (loading) return <LoadingSpinner />;
  if (!store) return null;

  // Get images array, default to empty array
  const images = store.images || [];

  return (
    <div className="store-detail">
      <button onClick={() => navigate(-1)} className="store-detail-back">
        <FaArrowLeft /> Back
      </button>

      <div className="store-detail-grid">
        {/* Main Content */}
        <div className="store-detail-main">
          <div className="store-detail-card">
            {/* Image Slider Section */}
            <div className="store-detail-image-slider">
              {images.length > 0 ? (
                <>
                  <div className="store-detail-image-container">
                    <img
                      src={images[currentImageIndex]?.image_url}
                      alt={images[currentImageIndex]?.caption || store.name}
                      className="store-detail-slider-image"
                    />

                    {/* Image Navigation Arrows */}
                    {images.length > 1 && (
                      <>
                        <button
                          onClick={goToPreviousImage}
                          className="store-detail-slider-arrow store-detail-slider-arrow-left"
                        >
                          <FaChevronLeft />
                        </button>
                        <button
                          onClick={goToNextImage}
                          className="store-detail-slider-arrow store-detail-slider-arrow-right"
                        >
                          <FaChevronRight />
                        </button>
                      </>
                    )}

                    {/* Image Counter and Caption */}
                    <div className="store-detail-image-counter">
                      {images.length > 1 && (
                        <span>{currentImageIndex + 1} / {images.length}</span>
                      )}
                      {images[currentImageIndex]?.caption && (
                        <span className="store-detail-image-caption">
                          {images[currentImageIndex].caption}
                        </span>
                      )}
                      {images[currentImageIndex]?.is_primary && (
                        <span className="store-detail-image-primary-badge">Primary</span>
                      )}
                    </div>
                  </div>

                  {/* Thumbnail Navigation */}
                  {images.length > 1 && (
                    <div className="store-detail-thumbnails">
                      {images.map((image, index) => (
                        <div
                          key={index}
                          className={`store-detail-thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                          onClick={() => goToImage(index)}
                        >
                          <img src={image.image_url} alt={image.caption || `Image ${index + 1}`} />
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="store-detail-image-placeholder">
                  <FaImage className="store-detail-placeholder-icon" />
                  <span>{store.name}</span>
                </div>
              )}

              {/* Owner Actions - Add Image Button */}
              {isOwner && (
                <div className="store-detail-actions">
                  <button
                    onClick={() => setShowAddImageForm(!showAddImageForm)}
                    className="store-detail-action-btn"
                  >
                    <FaPlus color="var(--success-500)" />
                  </button>
                  <Link to={`/edit-store/${id}`} className="store-detail-action-btn">
                    <FaEdit color="var(--info-500)" />
                  </Link>
                  <button onClick={handleDeleteStore} className="store-detail-action-btn">
                    <FaTrash color="var(--error-500)" />
                  </button>
                  {/* </div>
                <div className="store-detail-image-actions"> */}
                </div>
              )}
            </div>

            {/* Floated Add Image Form */}
            {showAddImageForm && isOwner && (
              <div className="store-detail-add-image-overlay">
                <div className="store-detail-add-image-form" ref={imageFormRef}>
                  <div className="store-detail-add-image-header">
                    <h3 className="store-detail-add-image-title">Add New Image</h3>
                    <button
                      onClick={closeImageForm}
                      className="store-detail-add-image-close"
                    >
                      <FaTimes />
                    </button>
                  </div>

                  <form onSubmit={handleImageUpload}>
                    <div className="form-group">
                      <label className="form-label">Image URL *</label>
                      <input
                        type="url"
                        value={imageData.image_url}
                        onChange={(e) => setImageData({ ...imageData, image_url: e.target.value })}
                        className="form-input"
                        placeholder="https://example.com/image.jpg"
                        required
                      />
                      <small className="form-text">
                        Enter a direct URL to your image (supports JPG, PNG, GIF)
                      </small>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Caption (Optional)</label>
                      <input
                        type="text"
                        value={imageData.caption}
                        onChange={(e) => setImageData({ ...imageData, caption: e.target.value })}
                        className="form-input"
                        placeholder="Brief description of the image"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        <input
                          type="checkbox"
                          checked={imageData.is_primary}
                          onChange={(e) => setImageData({ ...imageData, is_primary: e.target.checked })}
                        />
                        Set as Primary Image
                      </label>
                      <small className="form-text">
                        The primary image will be displayed first in the slider
                      </small>
                    </div>

                    <div className="store-detail-add-image-actions">
                      <button
                        type="submit"
                        disabled={uploadingImage}
                        className="btn btn-primary"
                      >
                        {uploadingImage ? 'Uploading...' : 'Upload Image'}
                      </button>
                      <button
                        type="button"
                        onClick={closeImageForm}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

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
                    <span className="store-detail-info-label">Address</span>
                    <br />
                    <span className="store-detail-info-value">{store.address}</span>
                  </div>
                </div>

                {store.contact_phone && (
                  <div className="store-detail-info-item">
                    <FaPhone className="store-detail-info-icon" />
                    <div>
                      <span className="store-detail-info-label">Phone</span>
                      <br />
                      <span className="store-detail-info-value">
                        <a href={`tel:${store.contact_phone}`}>
                          {store.contact_phone}
                        </a>
                      </span>
                    </div>
                  </div>
                )}

                {store.contact_email && (
                  <div className="store-detail-info-item">
                    <FaEnvelope className="store-detail-info-icon" />
                    <div>
                      <span className="store-detail-info-label">Email</span>
                      <br />
                      <span className="store-detail-info-value">
                        <a href={`mailto:${store.contact_email}`}>
                          {store.contact_email}
                        </a>
                      </span>
                    </div>
                  </div>
                )}

                {store.website && (
                  <div className="store-detail-info-item">
                    <FaGlobe className="store-detail-info-icon" />
                    <div>
                      <span className="store-detail-info-label">Website</span>
                      <br />
                      <span className="store-detail-info-value">
                        <a href={store.website} target="_blank" rel="noopener noreferrer">
                          {store.website}
                        </a>
                      </span>
                    </div>
                  </div>
                )}

                {store.working_hours && (
                  <div className="store-detail-info-item" style={{ gridColumn: '1 / -1' }}>
                    <FaClock className="store-detail-info-icon" />
                    <div>
                      <span className="store-detail-info-label">Working Hours</span>
                      <br />
                      <pre className="store-detail-info-value" style={{ whiteSpace: 'pre-wrap', fontSize: '0.75rem' }}>
                        <WeekTimeCards
                          data={store.working_hours}
                        />
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Services */}
          {isOwner && store.services && store.services.length > 0 && (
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
                  <p>Total Images: {images.length}</p>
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