import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
    FaWhatsapp,
    FaGlobe,
    FaChevronDown,
    FaCheck
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../hooks/useLanguage'; // Import your language hook
import logo from '../../assets/images/logo2.png';
import { useEffect } from 'react';

export function Footer() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { t, changeLanguage, currentLanguage } = useLanguage("footer");
    const [showScrollTop, setShowScrollTop] = React.useState(false);
    const [isLanguageOpen, setIsLanguageOpen] = React.useState(false);
    const currentYear = new Date().getFullYear();

    // Language options
    const languages = [
        { code: 'en', label: 'English', flag: '🇺🇸' },
        { code: 'ar', label: 'العربية', flag: '🇪🇬' },
        { code: 'fr', label: 'Français', flag: '🇫🇷' },
        { code: 'es', label: 'Español', flag: '🇪🇸' },
        { code: 'de', label: 'Deutsch', flag: '🇩🇪' }
    ];

    // Show/hide scroll to top button
    useEffect(() => {
        const handleScroll = () => {
            setShowScrollTop(window.scrollY > 300);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close language dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!e.target.closest('.language-selector')) {
                setIsLanguageOpen(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const setLanguage = (langCode) => {
        changeLanguage(langCode);
        setIsLanguageOpen(false);
    };

    const getCurrentLanguageLabel = () => {
        const lang = languages.find(lang => lang.code === currentLanguage);
        return lang ? `${lang.flag}` : '🌐';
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
                            {t('footer.description') ||
                                'Connecting businesses with customers through innovative store rental solutions. Discover, connect, and grow your business with Rentora.'}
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
                        <h3 className="footer-title">{t('footer.quickLinks') || 'Quick Links'}</h3>
                        <ul className="footer-links">
                            <li><Link to="/"><FaHome /> {t('footer.home') || 'Home'}</Link></li>
                            <li><Link to="/stores"><FaStore /> {t('footer.browseStores') || 'Browse Stores'}</Link></li>
                            <li><Link to="/map"><FaMap />{t('footer.map') || 'Map'}</Link></li>
                        </ul>
                    </div>

                    {/* Column 3: User Links */}
                    <div className="footer-col">
                        <h3 className="footer-title">{t('footer.account') || 'Account'}</h3>
                        <ul className="footer-links">
                            {isAuthenticated ? (
                                <>
                                    <li><Link to="/dashboard"><FaTachometerAlt /> {t('footer.dashboard') || 'Dashboard'}</Link></li>
                                    <li><Link to="/profile"> <FaUser /> {t('footer.profile') || 'Profile Settings'}</Link></li>
                                    <li><Link to="/create-store"> <FaPlus /> {t('footer.createStore') || 'Create Store'}</Link></li>
                                </>
                            ) : (
                                <>
                                    <li><Link to="/login"><FaSignInAlt /> {t('footer.login') || 'Login'}</Link></li>
                                    <li><Link to="/register"><FaUserPlus /> {t('footer.register') || 'Register'}</Link></li>
                                </>
                            )}
                        </ul>
                    </div>

                    {/* Column 4: Contact */}
                    <div className="footer-col">
                        <h3 className="footer-title">{t('footer.contactUs') || 'Contact Us'}</h3>
                        <ul className="footer-contact">
                            <li>
                                <FaMapMarkerAlt />
                                <span>{t('footer.address') || '123 Business St, City, Country'}</span>
                            </li>
                            <li>
                                <FaEnvelope />
                                <a href="mailto:support@rentora.com">support@rentora.com</a>
                            </li>
                            <li>
                                <FaWhatsapp />
                                <a href="tel:+201552551432">+201552551432</a>
                            </li>
                        </ul>
                        <div className="footer-hours">
                            <p>{t('footer.supportHours') || 'Support Hours:'}</p>
                            <span>{t('footer.hours') || 'Sat - Thu: 9:00 AM - 6:00 PM'}</span>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="footer-bottom">
                    <p className="footer-copyright">
                        &copy; {currentYear} Rentora. {t('footer.allRightsReserved') || 'All rights reserved.'}
                    </p>
                    <div className="footer-legal">
                        <Link to="/privacy">{t('footer.privacyPolicy') || 'Privacy Policy'}</Link>
                        <span className="footer-divider">|</span>
                        <Link to="/terms">{t('footer.termsOfService') || 'Terms of Service'}</Link>
                        <span className="footer-divider">|</span>
                        <Link to="/cookies">{t('footer.cookiePolicy') || 'Cookie Policy'}</Link>
                    </div>
                </div>
            </div>

            {/* Floating Language Selector */}
            <div className="map-navigator">
                <button
                    className="map-navigator-btn"
                    onClick={() => navigate("/map")}
                    aria-label="Browse map"
                >
                    <FaMap color="white" />
                </button>
            </div>

            {/* Floating Language Selector */}
            <div className="language-selector">
                <button
                    className="language-selector-btn"
                    onClick={() => setIsLanguageOpen(!isLanguageOpen)}
                    aria-label="Select language"
                >
                    {/* <FaGlobe /> */}
                    <span>{getCurrentLanguageLabel()}</span>
                    {/* <FaChevronDown className={`language-chevron ${isLanguageOpen ? 'language-chevron-open' : ''}`} /> */}
                </button>

                {isLanguageOpen && (
                    <div className="language-dropdown">
                        {languages.map((lang) => (
                            <button
                                key={lang.code}
                                className={`language-option ${currentLanguage === lang.code ? 'language-option-active' : ''}`}
                                onClick={() => setLanguage(lang.code)}
                            >
                                <span className="language-flag">{lang.flag}</span>
                                <span className="language-label">{lang.label}</span>
                                {currentLanguage === lang.code && (
                                    <FaCheck className="language-check" />
                                )}
                            </button>
                        ))}
                    </div>
                )}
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