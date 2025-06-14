import React from 'react'
import { Link } from 'react-router-dom';
import { getHomePath } from '../../utils/paths';
import { useAuth } from '../../contexts/AuthContext';

export const Error = () => {
    const { currentUser } = useAuth()

    return (
        <div className="not-found-page">
            <div className="not-found-container">
                <div className="not-found-graphic">
                    <div className="error-code">404</div>
                    <div className="error-illustration">
                        <div className="astronaut">👨‍🚀</div>
                        <div className="planet">🪐</div>
                    </div>
                </div>

                <div className="not-found-content">
                    <h1>Lost in Space?</h1>
                    <p className="error-message">
                        The page you're looking for doesn't exist or has been moved.
                    </p>

                    <div className="action-buttons">
                        <Link to={getHomePath(currentUser)} className="home-btn">
                            Return Home
                        </Link>
                        <Link to="/contact" className="contact-btn">
                            Contact Support
                        </Link>
                    </div>

                    {/* <div className="search-suggestion">
                        <p>Or try searching:</p>
                        <div className="search-bar">
                            <input
                                type="text"
                                placeholder="Search our site..."
                            />
                            <button className="search-btn">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                    <path d="M15.5 14H14.71L14.43 13.73C15.41 12.59 16 11.11 16 9.5C16 5.91 13.09 3 9.5 3C5.91 3 3 5.91 3 9.5C3 13.09 5.91 16 9.5 16C11.11 16 12.59 15.41 13.73 14.43L14 14.71V15.5L19 20.49L20.49 19L15.5 14ZM9.5 14C7.01 14 5 11.99 5 9.5C5 7.01 7.01 5 9.5 5C11.99 5 14 7.01 14 9.5C14 11.99 11.99 14 9.5 14Z" fill="currentColor" />
                                </svg>
                            </button>
                        </div>
                    </div> */}
                </div>
            </div>
        </div>
    );
}