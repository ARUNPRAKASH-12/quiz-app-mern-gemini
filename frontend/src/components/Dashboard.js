import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizAPI, authAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalQuizzes: 0,
        totalAttempts: 0,
        averageScore: 0,
        currentStreak: 0,
        bestStreak: 0,
        totalScore: 0,
        timeSpent: 0,
        achievements: [],
        weeklyProgress: [],
        categoryStats: [],
        recentResults: []
    });
    const [recentQuizzes, setRecentQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPeriod, setSelectedPeriod] = useState('week');

    useEffect(() => {
        fetchDashboardData();
    }, [selectedPeriod]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsResponse, quizzesResponse, resultsResponse] = await Promise.all([
                authAPI.getUserStats(),
                quizAPI.getAllQuizzes({ limit: 6 }),
                quizAPI.getUserResults()
            ]);

            // Extract data with fallbacks
            const statsData = statsResponse.data?.data || statsResponse.data || {};
            const quizzesData = quizzesResponse.data?.data || quizzesResponse.data || [];
            const resultsData = resultsResponse.data?.data || resultsResponse.data || [];

            setStats({
                totalQuizzes: statsData.totalQuizzesTaken || 0,
                totalAttempts: statsData.totalAttempts || 0,
                averageScore: Math.round(statsData.averageScore || 0),
                currentStreak: statsData.currentStreak || 0,
                bestStreak: statsData.bestStreak || 0,
                bestScore: Math.round(statsData.bestScore || 0),
                totalScore: statsData.totalScore || 0,
                totalTimeSpent: statsData.totalTimeSpent || 0,
                timeSpent: statsData.timeSpent || 0,
                achievements: statsData.achievements || [],
                weeklyProgress: statsData.weeklyProgress || [],
                categoryStats: statsData.categoryStats || [],
                recentResults: Array.isArray(resultsData) ? resultsData.map(result => ({
                    ...result,
                    percentage: result.percentage || Math.round((result.correctAnswers / result.totalQuestions) * 100),
                    categoryColor: getCategoryColor(result.quiz?.category)
                })) : []
            });

            setRecentQuizzes(Array.isArray(quizzesData) ? quizzesData : []);
            
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            // Set default values on error
            setStats({
                totalQuizzes: 0,
                totalAttempts: 0,
                averageScore: 0,
                currentStreak: 0,
                bestStreak: 0,
                bestScore: 0,
                totalScore: 0,
                totalTimeSpent: 0,
                timeSpent: 0,
                achievements: [],
                weeklyProgress: [],
                categoryStats: [],
                recentResults: []
            });
            setRecentQuizzes([]);
        } finally {
            setLoading(false);
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            'Science': '#6366f1',
            'Mathematics': '#8b5cf6',
            'History': '#06b6d4',
            'Literature': '#10b981',
            'Geography': '#f59e0b',
            'Technology': '#ef4444',
            'Sports': '#84cc16',
            'General': '#64748b'
        };
        return colors[category] || '#64748b';
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    const formatTime = (minutes) => {
        const mins = Math.floor(minutes);
        if (mins < 60) return `${mins}m`;
        const hours = Math.floor(mins / 60);
        const remainingMins = Math.floor(mins % 60);
        return `${hours}h ${remainingMins}m`;
    };

    const getScoreColor = (percentage) => {
        if (percentage >= 90) return '#10b981';
        if (percentage >= 70) return '#f59e0b';
        if (percentage >= 50) return '#ef4444';
        return '#64748b';
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loading-spinner"></div>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            {/* Header Section */}
            <div className="dashboard-header">
                <div className="welcome-section">
                    <div className="greeting">
                        <h1>{getGreeting()}, {user?.firstName || user?.username}!</h1>
                        <p>Ready to challenge yourself with some exciting quizzes?</p>
                    </div>
                    <div className="streak-counter">
                        <div className="streak-icon">🔥</div>
                        <div className="streak-info">
                            <span className="streak-number">{stats.currentStreak || 0}</span>
                            <span className="streak-label">Day Streak</span>
                        </div>
                    </div>
                </div>
                
                <div className="cta-section">
                    <div className="cta-content">
                        <h3>Let's Start Now!</h3>
                        <p>Play, Learn and Explore with Exciting Quizzes!</p>
                        <button className="cta-button" onClick={() => navigate('/quizzes')}>
                            <span>Start Quiz</span>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </button>
                    </div>
                    <div className="cta-illustration">
                        <div className="character-sitting">
                            <div className="character-body"></div>
                            <div className="character-head"></div>
                            <div className="books-stack"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="stats-grid">
                <div className="stat-card primary">
                    <div className="stat-icon">📚</div>
                    <div className="stat-content">
                        <h3>{stats.totalQuizzes}</h3>
                        <p>Quizzes Taken</p>
                    </div>
                </div>
                
                <div className="stat-card success">
                    <div className="stat-icon">⚡</div>
                    <div className="stat-content">
                        <h3>{stats.averageScore}%</h3>
                        <p>Average Score</p>
                    </div>
                </div>
                
                <div className="stat-card warning">
                    <div className="stat-icon">🏆</div>
                    <div className="stat-content">
                        <h3>{stats.bestScore}%</h3>
                        <p>Best Score</p>
                    </div>
                </div>
                
                <div className="stat-card info">
                    <div className="stat-icon">⏱️</div>
                    <div className="stat-content">
                        <h3>{formatTime(stats.totalTimeSpent)}</h3>
                        <p>Time Spent</p>
                    </div>
                </div>
            </div>

            {/* Recent Performance & Quick Actions */}
            <div className="dashboard-grid">
                {/* Performance Chart */}
                <div className="performance-section">
                    <div className="section-header">
                        <h3>Performance Overview</h3>
                        <div className="period-selector">
                            <button 
                                className={selectedPeriod === 'week' ? 'active' : ''} 
                                onClick={() => setSelectedPeriod('week')}
                            >
                                Week
                            </button>
                            <button 
                                className={selectedPeriod === 'month' ? 'active' : ''} 
                                onClick={() => setSelectedPeriod('month')}
                            >
                                Month
                            </button>
                            <button 
                                className={selectedPeriod === 'year' ? 'active' : ''} 
                                onClick={() => setSelectedPeriod('year')}
                            >
                                Year
                            </button>
                        </div>
                    </div>
                    
                    <div className="performance-chart">
                        <div className="chart-container">
                            {(stats.recentResults || []).slice(0, 7).map((result, index) => (
                                <div key={index} className="chart-bar">
                                    <div 
                                        className="bar-fill" 
                                        style={{ 
                                            height: `${result.percentage}%`,
                                            backgroundColor: getScoreColor(result.percentage)
                                        }}
                                    ></div>
                                    <span className="bar-label">
                                        {new Date(result.createdAt).toLocaleDateString('en-US', { weekday: 'short' })}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Recent Results */}
                <div className="recent-results-section">
                    <div className="section-header">
                        <h3>Recent Results</h3>
                        <button className="view-all-btn" onClick={() => navigate('/results')}>View All</button>
                    </div>
                    
                    <div className="results-list">
                        {(stats.recentResults || []).slice(0, 5).map((result, index) => (
                            <div key={index} className="result-item">
                                <div className="result-icon" style={{ backgroundColor: result.categoryColor }}>
                                    {result.quiz?.category?.charAt(0) || 'Q'}
                                </div>
                                <div className="result-info">
                                    <h4>{result.quiz?.title}</h4>
                                    <p>{result.correctAnswers}/{result.totalQuestions} correct</p>
                                </div>
                                <div className="result-score">
                                    <span className="score-badge" style={{ backgroundColor: getScoreColor(result.percentage) }}>
                                        {result.percentage}%
                                    </span>
                                    <span className="result-date">
                                        {new Date(result.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Popular Quizzes */}
            <div className="popular-quizzes-section">
                <div className="section-header">
                    <h3>Popular Quizzes</h3>
                    <button className="view-all-btn" onClick={() => navigate('/quizzes')}>View All</button>
                </div>
                
                <div className="quiz-grid">
                    {(recentQuizzes || []).map((quiz, index) => (
                        <div key={quiz._id} className="quiz-card">
                            <div className="quiz-card-header">
                                <div className="quiz-category" style={{ backgroundColor: getCategoryColor(quiz.category) }}>
                                    {quiz.category}
                                </div>
                                <div className="quiz-difficulty">
                                    <span className={`difficulty-badge ${quiz.difficulty?.toLowerCase()}`}>
                                        {quiz.difficulty || 'Medium'}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="quiz-content">
                                <h4>{quiz.title}</h4>
                                <p>{quiz.description}</p>
                                
                                <div className="quiz-stats">
                                    <span>📝 {quiz.questions?.length || 0} Questions</span>
                                    <span>⏱️ {quiz.timeLimit || 30} min</span>
                                </div>
                            </div>
                            
                            <button className="quiz-start-btn" onClick={() => navigate(`/quiz/${quiz._id}`)}>
                                Start Quiz
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                    <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;