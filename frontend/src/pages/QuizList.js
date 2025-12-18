import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quizAPI } from '../services/api';
import { toast } from 'react-toastify';
import './QuizList.css';

const QuizList = () => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const response = await quizAPI.getAllQuizzes();
            setQuizzes(response.data.data || response.data);
        } catch (error) {
            toast.error('Failed to load quizzes');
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

    const filteredQuizzes = filter === 'all' 
        ? quizzes 
        : quizzes.filter(quiz => quiz.category.toLowerCase() === filter.toLowerCase());

    if (loading) {
        return (
            <div className="quiz-list-loading">
                <div className="loading-spinner"></div>
                <p>Loading quizzes...</p>
            </div>
        );
    }

    return (
        <div className="quiz-list-container">
            <div className="quiz-list-header">
                <div>
                    <h1>Available Quizzes</h1>
                    <p>Choose a quiz to test your knowledge</p>
                </div>
                <Link to="/create-quiz" className="create-quiz-btn">
                    <span>🤖</span>
                    Create Quiz with AI
                </Link>
            </div>

            <div className="quiz-filters">
                <button 
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All
                </button>
                <button 
                    className={`filter-btn ${filter === 'science' ? 'active' : ''}`}
                    onClick={() => setFilter('science')}
                >
                    Science
                </button>
                <button 
                    className={`filter-btn ${filter === 'mathematics' ? 'active' : ''}`}
                    onClick={() => setFilter('mathematics')}
                >
                    Mathematics
                </button>
                <button 
                    className={`filter-btn ${filter === 'history' ? 'active' : ''}`}
                    onClick={() => setFilter('history')}
                >
                    History
                </button>
            </div>

            <div className="quiz-grid">
                {filteredQuizzes.map((quiz) => (
                    <div key={quiz._id} className="quiz-card">
                        <div className="quiz-card-header">
                            <div 
                                className="quiz-category" 
                                style={{ backgroundColor: getCategoryColor(quiz.category) }}
                            >
                                {quiz.category}
                            </div>
                            <div className="quiz-difficulty">
                                <span className={`difficulty-badge ${quiz.difficulty?.toLowerCase() || 'medium'}`}>
                                    {quiz.difficulty || 'Medium'}
                                </span>
                            </div>
                        </div>

                        <div className="quiz-content">
                            <h3>{quiz.title}</h3>
                            <p>{quiz.description}</p>

                            <div className="quiz-stats">
                                <div className="stat">
                                    <span className="stat-icon">📝</span>
                                    <span>{quiz.questions?.length || 0} Questions</span>
                                </div>
                                <div className="stat">
                                    <span className="stat-icon">⏱️</span>
                                    <span>{quiz.timeLimit || 30} min</span>
                                </div>
                                <div className="stat">
                                    <span className="stat-icon">🎯</span>
                                    <span>{quiz.passingScore || 70}% to pass</span>
                                </div>
                            </div>
                        </div>

                        <Link 
                            to={`/quiz/${quiz._id}`} 
                            className="quiz-start-btn"
                        >
                            Start Quiz
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </Link>
                    </div>
                ))}
            </div>

            {filteredQuizzes.length === 0 && (
                <div className="no-quizzes">
                    <div className="no-quizzes-icon">📚</div>
                    <h3>No quizzes found</h3>
                    <p>Try changing your filter or check back later for new quizzes.</p>
                </div>
            )}
        </div>
    );
};

export default QuizList;