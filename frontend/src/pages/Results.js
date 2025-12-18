// src/pages/Results.js
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizAPI, geminiAPI } from '../services/api';
import { toast } from 'react-toastify';
import './Results.css';

const Results = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedResult, setSelectedResult] = useState(null);
    const [aiFeeback, setAiFeedback] = useState(null);
    const [loadingFeedback, setLoadingFeedback] = useState(false);

    // If coming from quiz submission, we have result data in location.state
    const quizResult = location.state?.result;
    const quiz = location.state?.quiz;

    useEffect(() => {
        if (quizResult) {
            setSelectedResult(quizResult);
            setLoading(false);
        } else {
            fetchUserResults();
        }
    }, [quizResult]);

    const fetchUserResults = async () => {
        try {
            const response = await quizAPI.getUserResults();
            setResults(response.data.data);
        } catch (error) {
            toast.error('Failed to load results');
        } finally {
            setLoading(false);
        }
    };

    const generateAIFeedback = async (resultId) => {
        try {
            setLoadingFeedback(true);
            const response = await geminiAPI.generateFeedback(resultId);
            setAiFeedback(response.data.data);
        } catch (error) {
            toast.error('Failed to generate AI feedback');
        } finally {
            setLoadingFeedback(false);
        }
    };

    const getGradeColor = (percentage) => {
        if (percentage >= 90) return '#10b981'; // green
        if (percentage >= 80) return '#3b82f6'; // blue  
        if (percentage >= 70) return '#f59e0b'; // yellow
        if (percentage >= 60) return '#ef4444'; // red
        return '#6b7280'; // gray
    };

    const getGradeLetter = (percentage) => {
        if (percentage >= 90) return 'A';
        if (percentage >= 80) return 'B';
        if (percentage >= 70) return 'C';
        if (percentage >= 60) return 'D';
        return 'F';
    };

    const formatTime = (seconds) => {
        // Handle undefined, null, NaN, or non-numeric values
        const timeInSeconds = Math.floor(Number(seconds) || 0);
        const minutes = Math.floor(timeInSeconds / 60);
        const remainingSeconds = Math.floor(timeInSeconds % 60);
        return `${minutes}m ${remainingSeconds}s`;
    };

    if (loading) {
        return (
            <div className="results-loading">
                <div className="spinner"></div>
                <p>Loading results...</p>
            </div>
        );
    }

    // Single result view (from quiz submission)
    if (selectedResult) {
        // Add safety checks for all fields
        const correctAnswers = Number(selectedResult.correctAnswers) || 0;
        const totalQuestions = Number(selectedResult.totalQuestions) || 1; // Avoid division by zero
        const timeSpent = Number(selectedResult.totalTimeSpent || selectedResult.timeSpent) || 0;
        const percentage = selectedResult.percentage || Math.round((correctAnswers / totalQuestions) * 100);
        
        return (
            <div className="results-container">
                <div className="result-card">
                    <div className="result-header">
                        <h1>Quiz Complete!</h1>
                        <div className="score-circle" style={{ borderColor: getGradeColor(percentage) }}>
                            <span className="score-percentage" style={{ color: getGradeColor(percentage) }}>
                                {percentage}%
                            </span>
                            <span className="score-grade">{getGradeLetter(percentage)}</span>
                        </div>
                    </div>

                    <div className="result-stats">
                        <div className="stat-item">
                            <span className="stat-icon">✅</span>
                            <div>
                                <strong>{correctAnswers}</strong>
                                <p>Correct Answers</p>
                            </div>
                        </div>
                        <div className="stat-item">
                            <span className="stat-icon">❌</span>
                            <div>
                                <strong>{totalQuestions - correctAnswers}</strong>
                                <p>Incorrect Answers</p>
                            </div>
                        </div>
                        <div className="stat-item">
                            <span className="stat-icon">⏱️</span>
                            <div>
                                <strong>{formatTime(timeSpent)}</strong>
                                <p>Time Spent</p>
                            </div>
                        </div>
                        <div className="stat-item">
                            <span className="stat-icon">📊</span>
                            <div>
                                <strong>{totalQuestions}</strong>
                                <p>Total Questions</p>
                            </div>
                        </div>
                    </div>

                    <div className="result-actions">
                        <button 
                            onClick={() => generateAIFeedback(selectedResult._id)}
                            disabled={loadingFeedback}
                            className="ai-feedback-btn"
                        >
                            {loadingFeedback ? 'Generating...' : '🤖 Get AI Feedback'}
                        </button>
                        <Link to="/quizzes" className="btn btn-primary">
                            Take Another Quiz
                        </Link>
                        <Link to="/dashboard" className="btn btn-secondary">
                            View Dashboard
                        </Link>
                    </div>

                    {aiFeeback && (
                        <div className="ai-feedback">
                            <h3>🤖 AI Feedback</h3>
                            <div className="feedback-content">
                                {aiFeeback.analysis && (
                                    <>
                                        <p><strong>Performance Analysis:</strong></p>
                                        <p>{aiFeeback.analysis}</p>
                                    </>
                                )}
                                
                                {aiFeeback.strengths && aiFeeback.strengths.length > 0 && (
                                    <>
                                        <p><strong>Strengths:</strong></p>
                                        <ul>
                                            {aiFeeback.strengths.map((strength, index) => (
                                                <li key={index}>{strength}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                                
                                {aiFeeback.improvements && aiFeeback.improvements.length > 0 && (
                                    <>
                                        <p><strong>Areas for Improvement:</strong></p>
                                        <ul>
                                            {aiFeeback.improvements.map((improvement, index) => (
                                                <li key={index}>{improvement}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                                
                                {aiFeeback.recommendations && (
                                    <>
                                        <p><strong>Recommendations:</strong></p>
                                        <p>{aiFeeback.recommendations}</p>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Results history view
    return (
        <div className="results-container">
            <div className="results-header">
                <h1>Your Quiz Results</h1>
                <p>Track your progress and see how you've improved over time</p>
            </div>

            {results.length === 0 ? (
                <div className="no-results">
                    <div className="no-results-icon">📊</div>
                    <h3>No Results Yet</h3>
                    <p>You haven't taken any quizzes yet. Start your learning journey!</p>
                    <Link to="/quizzes" className="btn btn-primary">
                        Browse Quizzes
                    </Link>
                </div>
            ) : (
                <div className="results-grid">
                    {results.map((result) => {
                        const correctAnswers = Number(result.correctAnswers) || 0;
                        const totalQuestions = Number(result.totalQuestions) || 1;
                        const percentage = result.percentage || Math.round((correctAnswers / totalQuestions) * 100);
                        
                        return (
                            <div key={result._id} className="result-card small">
                                <div className="result-quiz-info">
                                    <h3>{result.quiz?.title || 'Quiz'}</h3>
                                    <p className="result-date">
                                        {new Date(result.completedAt).toLocaleDateString()}
                                    </p>
                                </div>

                                <div className="result-score">
                                    <div className="score-circle small" style={{ borderColor: getGradeColor(percentage) }}>
                                        <span className="score-percentage" style={{ color: getGradeColor(percentage) }}>
                                            {percentage}%
                                        </span>
                                    </div>
                                </div>

                                <div className="result-details">
                                    <div className="detail-item">
                                        <span>Score:</span>
                                        <span>{correctAnswers}/{totalQuestions}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span>Time:</span>
                                        <span>{formatTime(result.totalTimeSpent || result.timeSpent)}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span>Grade:</span>
                                        <span style={{ color: getGradeColor(percentage) }}>
                                            {getGradeLetter(percentage)}
                                        </span>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => setSelectedResult(result)}
                                    className="view-details-btn"
                                >
                                    View Details
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Results;