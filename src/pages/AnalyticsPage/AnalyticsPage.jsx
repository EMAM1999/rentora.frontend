import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    FaUsers, FaEye, FaStar, FaCalendarAlt,
    FaChartLine, FaClock, FaMobileAlt, FaDesktop,
    FaFacebook, FaGoogle, FaTwitter, FaInstagram,
    FaLinkedin, FaGlobe
} from 'react-icons/fa';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { getMyStoresRequest, getStoreRequest } from '../../services/requests/stores';
import { getStoreAnalyticsRequest } from '../../services/requests/Admin';

export default function AnalyticsPage() {
    const { storeId } = useParams();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [analytics, setAnalytics] = useState(null);
    const [stores, setStores] = useState([]);
    const [selectedStore, setSelectedStore] = useState(null);
    const [period, setPeriod] = useState('30d');

    useEffect(() => {
        if (storeId) {
            fetchAnalytics(storeId, period);
            fetchStoreDetails(storeId);
        } else {
            fetchUserStores();
        }
    }, [storeId, period]);

    const fetchUserStores = async () => {
        getMyStoresRequest({
            setIsLoading: setLoading,
            setData: (data) => setStores(data.stores || []),
            onSuccess: (data) => {
                if (data.stores?.length > 0 && !storeId) {
                    setSelectedStore(data.stores[0]);
                    fetchAnalytics(data.stores[0].id, period);
                }
            },
            onFailure: (error) => console.error('Failed to fetch stores:', error),
        });
    };

    const fetchStoreDetails = async (id) => {
        getStoreRequest({
            id,
            setData: (data) => {
                setSelectedStore(data.store);
            },
            onFailure: (error) => {
                console.error('Failed to fetch store:', error.data.message);
            }
        });
    };

    const fetchAnalytics = async (id, p) => {
        getStoreAnalyticsRequest({
            id,
            params: {
                "period": p
            },
            setIsLoading: setLoading,
            setData: (data) => {
                setAnalytics(data.analytics);
            }, onFailure: (error) =>
                console.error('Failed to fetch analytics:', error)

        });
    };

    const handleStoreSelect = (store) => {
        setSelectedStore(store);
        fetchAnalytics(store.id, period);
    };

    const handlePeriodChange = (newPeriod) => {
        setPeriod(newPeriod);
        if (selectedStore) {
            fetchAnalytics(selectedStore.id, newPeriod);
        }
    };

    if (loading) return <LoadingSpinner />;

    if (!selectedStore) {
        return (
            <div className="analytics-page">
                <div className="analytics-empty">
                    <FaChartLine className="analytics-empty-icon" />
                    <h3>No Store Selected</h3>
                    <p>Select a store to view analytics</p>
                    {stores.length > 0 && (
                        <div className="analytics-store-select">
                            {stores.map((store) => (
                                <button
                                    key={store.id}
                                    onClick={() => handleStoreSelect(store)}
                                    className="analytics-store-btn"
                                >
                                    {store.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="analytics-page">
            <div className="analytics-header">
                <div>
                    <h1 className="analytics-title">{selectedStore.name}</h1>
                    <p className="analytics-subtitle">Store Analytics Dashboard</p>
                </div>
                <div className="analytics-controls">
                    <div className="analytics-store-selector">
                        <select
                            value={selectedStore.id}
                            onChange={(e) => {
                                const store = stores.find(s => s.id === parseInt(e.target.value));
                                if (store) handleStoreSelect(store);
                            }}
                            className="analytics-select"
                        >
                            {stores.map((store) => (
                                <option key={store.id} value={store.id}>
                                    {store.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="analytics-period-selector">
                        <button
                            className={`analytics-period-btn ${period === '7d' ? 'active' : ''}`}
                            onClick={() => handlePeriodChange('7d')}
                        >
                            7D
                        </button>
                        <button
                            className={`analytics-period-btn ${period === '30d' ? 'active' : ''}`}
                            onClick={() => handlePeriodChange('30d')}
                        >
                            30D
                        </button>
                        <button
                            className={`analytics-period-btn ${period === '90d' ? 'active' : ''}`}
                            onClick={() => handlePeriodChange('90d')}
                        >
                            90D
                        </button>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="analytics-stats">
                <div className="analytics-stat-card">
                    <div className="analytics-stat-icon analytics-stat-icon-blue">
                        <FaEye />
                    </div>
                    <div>
                        <div className="analytics-stat-value">{analytics?.summary?.total_visits || 0}</div>
                        <div className="analytics-stat-label">Total Visits</div>
                    </div>
                </div>

                <div className="analytics-stat-card">
                    <div className="analytics-stat-icon analytics-stat-icon-green">
                        <FaUsers />
                    </div>
                    <div>
                        <div className="analytics-stat-value">{analytics?.summary?.unique_visitors || 0}</div>
                        <div className="analytics-stat-label">Unique Visitors</div>
                    </div>
                </div>

                <div className="analytics-stat-card">
                    <div className="analytics-stat-icon analytics-stat-icon-purple">
                        <FaStar />
                    </div>
                    <div>
                        <div className="analytics-stat-value">{analytics?.summary?.avg_rating || 0}</div>
                        <div className="analytics-stat-label">Average Rating</div>
                    </div>
                </div>

                <div className="analytics-stat-card">
                    <div className="analytics-stat-icon analytics-stat-icon-yellow">
                        <FaCalendarAlt />
                    </div>
                    <div>
                        <div className="analytics-stat-value">{analytics?.summary?.active_days || 0}</div>
                        <div className="analytics-stat-label">Active Days</div>
                    </div>
                </div>
            </div>

            {/* Daily Visits Chart */}
            <div className="analytics-chart">
                <h3 className="analytics-chart-title">Daily Visits</h3>
                <div className="analytics-chart-bars">
                    {analytics?.dailyVisits?.slice(0, 14).map((day, index) => {
                        const maxVisits = Math.max(...(analytics?.dailyVisits?.map(d => d.visits) || [1]), 1);
                        const height = (day.visits / maxVisits) * 200;
                        return (
                            <div key={index} className="analytics-bar-wrapper">
                                <div className="analytics-bar" style={{ height: `${height}px` }}>
                                    <span className="analytics-bar-value">{day.visits}</span>
                                </div>
                                <span className="analytics-bar-label">
                                    {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Traffic Sources */}
            <div className="analytics-grid">
                <div className="analytics-card">
                    <h3 className="analytics-card-title">Traffic Sources</h3>
                    <div className="analytics-traffic-list">
                        {analytics?.trafficSources?.map((source, index) => {
                            const total = analytics?.trafficSources?.reduce((sum, s) => sum + s.count, 0) || 1;
                            const percentage = ((source.count / total) * 100).toFixed(1);
                            const iconMap = {
                                'Direct': <FaGlobe />,
                                'Google': <FaGoogle />,
                                'Facebook': <FaFacebook />,
                                'Instagram': <FaInstagram />,
                                'Twitter': <FaTwitter />,
                                'LinkedIn': <FaLinkedin />,
                                'Other': <FaGlobe />
                            };
                            return (
                                <div key={index} className="analytics-traffic-item">
                                    <div className="analytics-traffic-icon">
                                        {iconMap[source.source] || <FaGlobe />}
                                    </div>
                                    <div className="analytics-traffic-info">
                                        <div className="analytics-traffic-name">{source.source}</div>
                                        <div className="analytics-traffic-bar-wrapper">
                                            <div
                                                className="analytics-traffic-bar"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="analytics-traffic-count">{source.count} ({percentage}%)</div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Popular Times */}
                <div className="analytics-card">
                    <h3 className="analytics-card-title">Popular Times</h3>
                    <div className="analytics-times-grid">
                        {analytics?.popularTimes?.map((time, index) => (
                            <div key={index} className="analytics-time-item">
                                <div className="analytics-time-hour">
                                    {String(time.hour).padStart(2, '0')}:00
                                </div>
                                <div className="analytics-time-bar-wrapper">
                                    <div
                                        className="analytics-time-bar"
                                        style={{
                                            width: `${(time.visits / Math.max(...(analytics?.popularTimes?.map(t => t.visits) || [1]))) * 100}%`
                                        }}
                                    />
                                </div>
                                <div className="analytics-time-count">{time.visits}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Visitors */}
            <div className="analytics-card">
                <h3 className="analytics-card-title">Recent Visitors</h3>
                <div className="analytics-visitors-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Visitor</th>
                                <th>IP Address</th>
                                <th>Time</th>
                                <th>Source</th>
                            </tr>
                        </thead>
                        <tbody>
                            {analytics?.recentVisitors?.slice(0, 10).map((visitor, index) => (
                                <tr key={index}>
                                    <td>
                                        {visitor.visitor_name || 'Anonymous'}
                                        {visitor.visitor_user_id && ' 👤'}
                                    </td>
                                    <td>{visitor.visitor_ip || 'N/A'}</td>
                                    <td>{new Date(visitor.visited_at).toLocaleString()}</td>
                                    <td>{visitor.referrer ? new URL(visitor.referrer).hostname : 'Direct'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}