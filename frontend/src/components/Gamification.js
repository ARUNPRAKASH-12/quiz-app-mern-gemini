import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './Gamification.css';

const Gamification = () => {
    const { user } = useAuth();
    const [achievements, setAchievements] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [userStats, setUserStats] = useState({
        level: 1,
        xp: 0,
        xpToNext: 100,
        streak: 0,
        badges: [],
        rank: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchGamificationData();
    }, []);

    const fetchGamificationData = async () => {
        try {
            setLoading(true);
            // Mock data for demonstration
            setUserStats({
                level: 5,
                xp: 1250,
                xpToNext: 1500,
                streak: 7,
                badges: [
                    { id: 1, name: 'First Quiz', icon: '🎯', description: 'Complete your first quiz', earned: true },
                    { id: 2, name: 'Speed Demon', icon: '⚡', description: 'Complete a quiz in under 5 minutes', earned: true },
                    { id: 3, name: 'Perfect Score', icon: '🏆', description: 'Get 100% on any quiz', earned: true },
                    { id: 4, name: 'Streak Master', icon: '🔥', description: '7-day quiz streak', earned: true },
                    { id: 5, name: 'Knowledge Seeker', icon: '📚', description: 'Complete 10 quizzes', earned: false },
                    { id: 6, name: 'Quiz Master', icon: '👑', description: 'Complete 50 quizzes', earned: false }
                ],
                rank: 3
            });

            setLeaderboard([
                { rank: 1, name: 'Alex Johnson', avatar: '👨‍💻', score: 2850, level: 8, badges: 12 },
                { rank: 2, name: 'Sarah Wilson', avatar: '👩‍🔬', score: 2640, level: 7, badges: 10 },
                { rank: 3, name: user?.firstName || 'You', avatar: '🧑‍🎓', score: 2380, level: 5, badges: 8, isCurrentUser: true },
                { rank: 4, name: 'Mike Chen', avatar: '👨‍🎨', score: 2150, level: 6, badges: 9 },
                { rank: 5, name: 'Emma Davis', avatar: '👩‍💼', score: 1920, level: 5, badges: 7 },
                { rank: 6, name: 'Ryan Smith', avatar: '👨‍🔧', score: 1750, level: 4, badges: 6 },
                { rank: 7, name: 'Lisa Garcia', avatar: '👩‍🎓', score: 1580, level: 4, badges: 5 },
                { rank: 8, name: 'David Brown', avatar: '👨‍🎓', score: 1420, level: 3, badges: 4 }
            ]);

            setAchievements([
                { id: 1, title: 'Daily Challenge Complete!', description: 'You completed today\'s quiz challenge', xp: 50, time: '2 hours ago', icon: '🎯' },
                { id: 2, title: 'New Badge Earned!', description: 'Streak Master - 7 consecutive days', xp: 100, time: '1 day ago', icon: '🔥' },
                { id: 3, title: 'Level Up!', description: 'You reached Level 5', xp: 200, time: '2 days ago', icon: '⭐' },
                { id: 4, title: 'Perfect Score!', description: 'Mathematics Quiz - 100%', xp: 75, time: '3 days ago', icon: '🏆' }
            ]);

        } catch (error) {
            console.error('Error fetching gamification data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getXPPercentage = () => {
        return ((userStats.xp - (userStats.level - 1) * 100) / 100) * 100;
    };

    const getLevelColor = (level) => {
        if (level >= 7) return '#8b5cf6';
        if (level >= 5) return '#3b82f6';
        if (level >= 3) return '#10b981';
        return '#64748b';
    };

    if (loading) {
        return (
            <div className="gamification-loading">
                <div className="loading-spinner"></div>
                <p>Loading your achievements...</p>
            </div>
        );
    }

    return (
        <div className="gamification">
            {/* User Progress Section */}
            <div className="progress-section">
                <div className="user-level-card">
                    <div className="level-header">
                        <div className="user-avatar-large">
                            <span className="avatar-emoji">🧑‍🎓</span>
                            <div className="level-badge" style={{ backgroundColor: getLevelColor(userStats.level) }}>
                                {userStats.level}
                            </div>
                        </div>
                        <div className="user-info">
                            <h2>{user?.firstName || user?.username}</h2>
                            <p className="user-title">Quiz Explorer</p>
                        </div>
                    </div>

                    <div className="xp-progress">
                        <div className="xp-bar">
                            <div 
                                className="xp-fill"
                                style={{ width: `${getXPPercentage()}%` }}
                            ></div>
                        </div>
                        <div className="xp-text">
                            <span>{userStats.xp} / {userStats.xpToNext} XP</span>
                            <span>Level {userStats.level}</span>
                        </div>
                    </div>

                    <div className="stats-row">
                        <div className="stat-item">
                            <div className="stat-icon">🔥</div>
                            <div className="stat-content">
                                <span className="stat-number">{userStats.streak}</span>
                                <span className="stat-label">Day Streak</span>
                            </div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-icon">🏆</div>
                            <div className="stat-content">
                                <span className="stat-number">#{userStats.rank}</span>
                                <span className="stat-label">Global Rank</span>
                            </div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-icon">🎖️</div>
                            <div className="stat-content">
                                <span className="stat-number">{userStats.badges.filter(b => b.earned).length}</span>
                                <span className="stat-label">Badges</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="gamification-grid">
                {/* Recent Achievements */}
                <div className="achievements-section">
                    <div className="section-header">
                        <h3>Recent Achievements</h3>
                        <button className="view-all-btn">View All</button>
                    </div>
                    
                    <div className="achievements-list">
                        {achievements.map((achievement) => (
                            <div key={achievement.id} className="achievement-item">
                                <div className="achievement-icon">{achievement.icon}</div>
                                <div className="achievement-content">
                                    <h4>{achievement.title}</h4>
                                    <p>{achievement.description}</p>
                                    <div className="achievement-meta">
                                        <span className="xp-earned">+{achievement.xp} XP</span>
                                        <span className="achievement-time">{achievement.time}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Leaderboard */}
                <div className="leaderboard-section">
                    <div className="section-header">
                        <h3>Leaderboard</h3>
                        <div className="leaderboard-tabs">
                            <button className="tab-btn active">Global</button>
                            <button className="tab-btn">Weekly</button>
                        </div>
                    </div>
                    
                    <div className="leaderboard-list">
                        {leaderboard.map((player) => (
                            <div 
                                key={player.rank} 
                                className={`leaderboard-item ${player.isCurrentUser ? 'current-user' : ''}`}
                            >
                                <div className="rank-badge">
                                    {player.rank <= 3 ? (
                                        <span className={`trophy rank-${player.rank}`}>
                                            {player.rank === 1 ? '🥇' : player.rank === 2 ? '🥈' : '🥉'}
                                        </span>
                                    ) : (
                                        <span className="rank-number">#{player.rank}</span>
                                    )}
                                </div>
                                
                                <div className="player-info">
                                    <div className="player-avatar">{player.avatar}</div>
                                    <div className="player-details">
                                        <span className="player-name">{player.name}</span>
                                        <span className="player-level">Level {player.level}</span>
                                    </div>
                                </div>
                                
                                <div className="player-stats">
                                    <span className="player-score">{player.score}</span>
                                    <span className="player-badges">{player.badges} badges</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Badges Section */}
            <div className="badges-section">
                <div className="section-header">
                    <h3>Badges Collection</h3>
                    <span className="badges-progress">
                        {userStats.badges.filter(b => b.earned).length} / {userStats.badges.length} earned
                    </span>
                </div>
                
                <div className="badges-grid">
                    {userStats.badges.map((badge) => (
                        <div 
                            key={badge.id} 
                            className={`badge-card ${badge.earned ? 'earned' : 'locked'}`}
                        >
                            <div className="badge-icon">{badge.icon}</div>
                            <div className="badge-content">
                                <h4>{badge.name}</h4>
                                <p>{badge.description}</p>
                                {badge.earned && (
                                    <div className="earned-indicator">
                                        <span>✓ Earned</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Daily Challenge */}
            <div className="daily-challenge">
                <div className="challenge-header">
                    <div className="challenge-icon">⚡</div>
                    <div className="challenge-content">
                        <h3>Daily Challenge</h3>
                        <p>Complete a Science quiz to earn bonus XP!</p>
                    </div>
                    <div className="challenge-reward">
                        <span className="reward-text">+100 XP</span>
                        <button className="challenge-btn">Start Challenge</button>
                    </div>
                </div>
                
                <div className="challenge-progress">
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: '0%' }}></div>
                    </div>
                    <span className="progress-text">0 / 1 completed</span>
                </div>
            </div>
        </div>
    );
};

export default Gamification;