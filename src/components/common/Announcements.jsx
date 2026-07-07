import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
// import api from '../../services/xapi';
import { FaBullhorn, FaTimes, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { getAnnouncementsRequest } from '../../services/requests/Announcements';

export default function Announcements({
  limit = 5,
  showControls = true,
  showDismiss = true,
  className = '',
  featured = null
}) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissedIds, setDismissedIds] = useState([]);

  useEffect(() => {
    fetchAnnouncements();
    // Load dismissed IDs from localStorage
    const dismissed = JSON.parse(localStorage.getItem('dismissed_announcements') || '[]');
    setDismissedIds(dismissed);
  }, []);

  const fetchAnnouncements = async () => {
    try {

      getAnnouncementsRequest({
        endPoint: '/admin/announcements',
        params: {
          "featured": featured
        },
        setIsLoading: setLoading,
        onSuccess: (data) => {
          setAnnouncements(data.announcements || []);
        }
      });

    } catch (error) {
      console.error('Failed to fetch announcements:', error);
    } finally {
      // setLoading(false);
    }
  };

  const dismissAnnouncement = (id) => {
    const newDismissed = [...dismissedIds, id];
    setDismissedIds(newDismissed);
    localStorage.setItem('dismissed_announcements', JSON.stringify(newDismissed));
  };

  const getVisibleAnnouncements = () => {
    return announcements.filter(a => !dismissedIds.includes(a.id));
  };

  const visibleAnnouncements = getVisibleAnnouncements();

  if (loading) return null;
  if (visibleAnnouncements.length === 0) return null;

  const displayAnnouncements = visibleAnnouncements.slice(0, limit);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % displayAnnouncements.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + displayAnnouncements.length) % displayAnnouncements.length);
  };

  return (
    <div className="container">
      <div className={`announcements-wrapper ${className}`}>
        {displayAnnouncements.length > 0 && (
          <div className="announcements-container">
            {/* Single Announcement Display */}
            {displayAnnouncements.length === 1 ? (
              <div className="announcement-item">
                <div className="announcement-icon">
                  <FaBullhorn />
                </div>
                <div className="announcement-content">
                  <h4>{displayAnnouncements[0].title}</h4>
                  <p>{displayAnnouncements[0].content}</p>
                  {displayAnnouncements[0].link_url && (
                    <a href={displayAnnouncements[0].link_url} className="announcement-link">
                      Learn More →
                    </a>
                  )}
                </div>
                {showDismiss && (
                  <button
                    className="announcement-dismiss"
                    onClick={() => dismissAnnouncement(displayAnnouncements[0].id)}
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            ) : (
              // Carousel for multiple announcements
              <div className="announcements-carousel">
                <div className="announcements-slide">
                  {displayAnnouncements[currentIndex] && (
                    <div className="announcement-item">
                      {displayAnnouncements[currentIndex].image_url && (
                        <div className="announcement-image-wrapper">
                          <img
                            src={displayAnnouncements[currentIndex].image_url}
                            alt={displayAnnouncements[currentIndex].title}
                            className="announcement-image"
                          />
                        </div>
                      )}
                      <div className="announcement-icon">
                        <FaBullhorn />
                      </div>
                      <div className="announcement-content">
                        <div className="announcement-badge">
                          {displayAnnouncements[currentIndex].type === 'promotion' && '🎉'}
                          {displayAnnouncements[currentIndex].type === 'ad' && '📢'}
                          {displayAnnouncements[currentIndex].type === 'alert' && '⚠️'}
                          <span className={`announcement-type-badge ${displayAnnouncements[currentIndex].type}`}>
                            {displayAnnouncements[currentIndex].type}
                          </span>
                        </div>
                        <h4>{displayAnnouncements[currentIndex].title}</h4>
                        <p>{displayAnnouncements[currentIndex].content}</p>
                        {displayAnnouncements[currentIndex].link_url && (
                          <a
                            href={displayAnnouncements[currentIndex].link_url}
                            className="announcement-link"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Learn More →
                          </a>
                        )}
                      </div>
                      {showDismiss && (
                        <button
                          className="announcement-dismiss"
                          onClick={() => dismissAnnouncement(displayAnnouncements[currentIndex].id)}
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {showControls && displayAnnouncements.length > 1 && (
                  <div className="announcements-controls">
                    <button onClick={prevSlide} className="announcements-control-btn">
                      <FaChevronLeft />
                    </button>
                    <div className="announcements-dots">
                      {displayAnnouncements.map((_, index) => (
                        <span
                          key={index}
                          className={`dot ${index === currentIndex ? 'active' : ''}`}
                          onClick={() => setCurrentIndex(index)}
                        />
                      ))}
                    </div>
                    <button onClick={nextSlide} className="announcements-control-btn">
                      <FaChevronRight />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}