import React from 'react';
import { Link } from 'react-router-dom';
import {
    FaFacebook,
    FaTwitter,
    FaInstagram,
    FaLinkedin,
    FaYoutube,
    FaMapMarkerAlt,
    FaEnvelope,
    FaPhone,
    FaArrowUp,
    FaStore,
    FaUser,
    FaChartLine,
    FaComments,
    FaHome,
    FaMap,
    FaUserPlus,
    FaSignInAlt,
    FaPlus,
    FaTachometerAlt,
    FaWhatsapp
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import logo from '../../assets/images/logo2.png';

export function Footer() {
    const { isAuthenticated } = useAuth();
    const [showScrollTop, setShowScrollTop] = React.useState(false);
    const currentYear = new Date().getFullYear();

    // Show/hide scroll to top button
    React.useEffect(() => {
        const handleScroll = () => {
            setShowScrollTop(window.scrollY > 300);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="footer">
            <div className="container">
                {/* Main Footer Content */}
                <div className="footer-grid">
                    {/* Column 1: Brand */}
                    <div className="footer-col">
                        <Link to="/" className="footer-logo">
                            <img width={50} src={logo} alt="Rentora" />
                            <span>Rentora</span>
                        </Link>
                        <p className="footer-description">
                            Connecting businesses with customers through innovative
                            store rental solutions. Discover, connect, and grow your
                            business with Rentora.
                        </p>
                        <div className="footer-social">
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                                <FaFacebook />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                                <FaTwitter />
                            </a>
                            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                                <FaInstagram />
                            </a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                                <FaLinkedin />
                            </a>
                            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                                <FaYoutube />
                            </a>
                        </div>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div className="footer-col">
                        <h3 className="footer-title">Quick Links</h3>
                        <ul className="footer-links">
                            <li><Link to="/"><FaHome /> Home</Link></li>
                            <li><Link to="/stores"><FaStore /> Browse Stores</Link></li>
                            <li><Link to="/map"><FaMap />Map</Link></li>
                        </ul>
                    </div>

                    {/* Column 3: User Links (only for authenticated users) */}
                    <div className="footer-col">
                        <h3 className="footer-title">Account</h3>
                        <ul className="footer-links">
                            {isAuthenticated ? (
                                <>
                                    <li><Link to="/dashboard"><FaTachometerAlt /> Dashboard</Link></li>
                                    <li><Link to="/profile"> <FaUser /> Profile Settings</Link></li>
                                    <li><Link to="/create-store"> <FaPlus /> Create Store</Link></li>
                                </>
                            ) : (
                                <>
                                    <li><Link to="/login"><FaSignInAlt /> Login</Link></li>
                                    <li><Link to="/register"><FaUserPlus /> Register</Link></li>
                                </>
                            )}
                        </ul>
                    </div>

                    {/* Column 4: Contact */}
                    <div className="footer-col">
                        <h3 className="footer-title">Contact Us</h3>
                        <ul className="footer-contact">
                            <li>
                                <FaMapMarkerAlt />
                                <span>123 Business St, City, Country</span>
                            </li>
                            <li>
                                <FaEnvelope />
                                <a href="mailto:support@rentora.com">support@rentora.com</a>
                            </li>
                            <li>
                                <FaWhatsapp />
                                <a href="tel:+1234567890">+201552551432</a>
                            </li>
                        </ul>
                        <div className="footer-hours">
                            <p>Support Hours:</p>
                            <span>Sat - Thu: 9:00 AM - 6:00 PM</span>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="footer-bottom">
                    <p className="footer-copyright">
                        &copy; {currentYear} Rentora. All rights reserved.
                    </p>
                    <div className="footer-legal">
                        <Link to="/privacy">Privacy Policy</Link>
                        <span className="footer-divider">|</span>
                        <Link to="/terms">Terms of Service</Link>
                        <span className="footer-divider">|</span>
                        <Link to="/cookies">Cookie Policy</Link>
                    </div>
                </div>
            </div>

            {/* Back to Top Button */}
            {showScrollTop && (
                <button
                    className="footer-scroll-top"
                    onClick={scrollToTop}
                    aria-label="Back to top"
                >
                    <FaArrowUp />
                </button>
            )}
        </footer>
    );
}