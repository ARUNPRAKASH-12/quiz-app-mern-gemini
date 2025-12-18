import React, { useState, useEffect } from 'react';
import { authAPI, quizAPI } from '../services/api';
import { toast } from 'react-toastify';
import './AdminPanel.css';

const AdminPanel = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalQuizzes: 0,
        totalAttempts: 0,
        averageScore: 0,
        recentActivity: []
    });
    const [users, setUsers] = useState([]);
    const [quizzes, setQuizzes] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        try {
            setLoading(true);
            const [statsResponse, usersResponse, quizzesResponse] = await Promise.all([
                authAPI.getUserStats(),
                authAPI.getAllUsers(),
                quizAPI.getAllQuizzes()
            ]);

            setStats(statsResponse.data);
            setUsers(usersResponse.data);
            setQuizzes(quizzesResponse.data);
            
            // Mock assessment data for demo
            setAssessments([
                {
                    id: 1,
                    company: 'AirBnB',
                    assessment: 'QA / Testing Assessment',
                    advisor: [{ name: 'John', avatar: '👨‍💼' }],
                    status: 'LAUNCHED',
                    launchDate: 'Nov 28, 2023',
                    fulfillment: 4,
                    total: 102
                },
                {
                    id: 2,
                    company: 'Apple',
                    assessment: 'DevOps Assessment',
                    advisor: [
                        { name: 'Sarah', avatar: '👩‍💼' },
                        { name: 'Mike', avatar: '👨‍💻' },
                        { name: 'Lisa', avatar: '👩‍🔬' }
                    ],
                    status: 'LAUNCHED',
                    launchDate: 'Nov 15, 2023',
                    fulfillment: 36,
                    total: 56
                },
                {
                    id: 3,
                    company: 'Meta',
                    assessment: 'Data Management Assessment',
                    advisor: [{ name: 'Alex', avatar: '👨‍🔬' }],
                    status: 'LAUNCHED',
                    launchDate: 'Nov 10, 2023',
                    fulfillment: 140,
                    total: 230
                },
                {
                    id: 4,
                    company: 'Microsoft',
                    assessment: 'Product Delivery',
                    advisor: [
                        { name: 'Emma', avatar: '👩‍💼' },
                        { name: 'James', avatar: '👨‍💼' }
                    ],
                    status: 'FULFILLED',
                    launchDate: 'Oct 21, 2023',
                    fulfillment: 105,
                    total: 111
                },
                {
                    id: 5,
                    company: 'Miro',
                    assessment: 'DevOps Assessment',
                    advisor: [{ name: 'Ryan', avatar: '👨‍💻' }],
                    status: 'FULFILLED',
                    launchDate: 'Oct 2, 2023',
                    fulfillment: 40,
                    total: 52
                }
            ]);
        } catch (error) {
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'LAUNCHED': return '#3b82f6';
            case 'FULFILLED': return '#10b981';
            default: return '#64748b';
        }
    };

    const getFulfillmentPercentage = (fulfillment, total) => {
        return Math.round((fulfillment / total) * 100);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="admin-loading">
                <div className="loading-spinner"></div>
                <p>Loading admin panel...</p>
            </div>
        );
    }

    return (
        <div className="admin-panel">
            {/* Header */}
            <div className="admin-header">
                <div className="header-content">
                    <div className="header-left">
                        <h1>Quiz.io</h1>
                        <div className="user-avatar">👤</div>
                    </div>
                    <div className="header-stats">
                        <div className="stat-item">
                            <div className="stat-icon companies">📚</div>
                            <div className="stat-content">
                                <span className="stat-number">{stats.totalQuizzes}</span>
                                <span className="stat-label">Total Quizzes</span>
                            </div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-icon assessments">📊</div>
                            <div className="stat-content">
                                <span className="stat-number">{assessments.length}</span>
                                <span className="stat-label">Launched Assessments</span>
                            </div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-icon assigned">👥</div>
                            <div className="stat-content">
                                <span className="stat-number">{stats.totalUsers}</span>
                                <span className="stat-label">Total Users</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="admin-nav">
                <div className="nav-tabs">
                    <button 
                        className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        View All
                    </button>
                    <button 
                        className={`nav-tab ${activeTab === 'launched' ? 'active' : ''}`}
                        onClick={() => setActiveTab('launched')}
                    >
                        Launched
                    </button>
                    <button 
                        className={`nav-tab ${activeTab === 'assigned' ? 'active' : ''}`}
                        onClick={() => setActiveTab('assigned')}
                    >
                        Assigned To Me
                    </button>
                </div>
                <button className="add-btn">
                    <span className="add-icon">+</span>
                    Add
                </button>
            </div>

            {/* Assessments Section */}
            <div className="assessments-section">
                <h2>Assessments</h2>
                
                <div className="assessments-table">
                    <div className="table-header">
                        <div className="header-cell company">Company</div>
                        <div className="header-cell assessment">Assessment</div>
                        <div className="header-cell advisor">Advisor</div>
                        <div className="header-cell status">Status</div>
                        <div className="header-cell launch">Launch Date</div>
                        <div className="header-cell fulfillment">Fulfillment</div>
                        <div className="header-cell actions">Actions</div>
                    </div>

                    <div className="table-body">
                        {assessments.map((assessment) => (
                            <div key={assessment.id} className="table-row">
                                <div className="cell company">
                                    {assessment.company}
                                </div>
                                
                                <div className="cell assessment">
                                    {assessment.assessment}
                                </div>
                                
                                <div className="cell advisor">
                                    <div className="advisor-list">
                                        {assessment.advisor.map((adv, index) => (
                                            <div key={index} className="advisor-item">
                                                <span className="advisor-avatar">{adv.avatar}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="cell status">
                                    <span 
                                        className="status-badge"
                                        style={{ backgroundColor: getStatusColor(assessment.status) }}
                                    >
                                        {assessment.status}
                                    </span>
                                </div>
                                
                                <div className="cell launch">
                                    <span className="launch-date">{assessment.launchDate}</span>
                                    <span className="days-ago">
                                        {Math.floor((new Date() - new Date(assessment.launchDate)) / (1000 * 60 * 60 * 24))} days ago
                                    </span>
                                </div>
                                
                                <div className="cell fulfillment">
                                    <div className="fulfillment-container">
                                        <div className="fulfillment-bar">
                                            <div 
                                                className="fulfillment-progress"
                                                style={{ 
                                                    width: `${getFulfillmentPercentage(assessment.fulfillment, assessment.total)}%`,
                                                    backgroundColor: assessment.status === 'FULFILLED' ? '#10b981' : '#3b82f6'
                                                }}
                                            ></div>
                                        </div>
                                        <span className="fulfillment-text">
                                            {assessment.fulfillment} out of {assessment.total}
                                        </span>
                                    </div>
                                </div>
                                
                                <div className="cell actions">
                                    <button className="view-btn">View</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Pagination */}
                <div className="pagination">
                    <span className="pagination-info">
                        Rows per page: 5 ▼
                    </span>
                    <span className="pagination-count">
                        1-5 of 34
                    </span>
                    <div className="pagination-controls">
                        <button className="pagination-btn">‹</button>
                        <button className="pagination-btn">›</button>
                    </div>
                </div>
            </div>

            {/* Quick Stats Cards */}
            <div className="quick-stats">
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-card-header">
                            <h3>User Engagement</h3>
                            <span className="trend-indicator positive">↗ +12%</span>
                        </div>
                        <div className="stat-card-content">
                            <div className="metric-large">{stats.totalAttempts}</div>
                            <p>Total Quiz Attempts</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-header">
                            <h3>Performance</h3>
                            <span className="trend-indicator positive">↗ +8%</span>
                        </div>
                        <div className="stat-card-content">
                            <div className="metric-large">{stats.averageScore}%</div>
                            <p>Average Score</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-header">
                            <h3>Active Users</h3>
                            <span className="trend-indicator positive">↗ +15%</span>
                        </div>
                        <div className="stat-card-content">
                            <div className="metric-large">{Math.floor(stats.totalUsers * 0.7)}</div>
                            <p>Users This Week</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-header">
                            <h3>Completion Rate</h3>
                            <span className="trend-indicator positive">↗ +5%</span>
                        </div>
                        <div className="stat-card-content">
                            <div className="metric-large">87%</div>
                            <p>Quiz Completion</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;