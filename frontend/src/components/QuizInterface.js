import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { toast } from 'react-toastify';
import './QuizInterface.css';

const QuizInterface = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [quizStarted, setQuizStarted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [initialTimeLimit, setInitialTimeLimit] = useState(0);

    useEffect(() => {
        fetchQuiz();
    }, [id]);

    useEffect(() => {
        let timer;
        if (quizStarted && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        handleSubmitQuiz();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [quizStarted, timeLeft]);

    const fetchQuiz = async () => {
        try {
            const response = await api.get(`/api/quiz/${id}`);
            setQuiz(response.data);
            const timeLimitInSeconds = response.data.timeLimit * 60;
            setTimeLeft(timeLimitInSeconds);
            setInitialTimeLimit(timeLimitInSeconds);
        } catch (error) {
            toast.error('Failed to load quiz');
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const startQuiz = () => {
        setQuizStarted(true);
        toast.success('Quiz started! Good luck!');
    };

    const handleAnswerSelect = (questionIndex, answer) => {
        setAnswers(prev => ({
            ...prev,
            [questionIndex]: answer
        }));
    };

    const goToQuestion = (index) => {
        setCurrentQuestion(index);
    };

    const nextQuestion = () => {
        if (currentQuestion < quiz.questions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
        }
    };

    const prevQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(prev => prev - 1);
        }
    };

    const handleSubmitQuiz = async () => {
        if (isSubmitting) return;
        
        setIsSubmitimeSpentInSeconds = initialTimeLimit - timeLeft;
            const response = await api.post('/api/quiz/submit', {
                quizId: id,
                answers: Object.entries(answers).map(([questionIndex, answer]) => ({
                    questionId: quiz.questions[parseInt(questionIndex)]._id,
                    selectedAnswer: answer
                })),
                timeSpent: timeSpentInSeconds questionId: quiz.questions[parseInt(questionIndex)]._id,
                    selectedAnswer: answer
                }))
            });

            toast.success('Quiz submitted successfully!');
            navigate(`/results/${response.data.resultId}`);
        } catch (error) {
            toast.error('Failed to submit quiz');
            setIsSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const getProgressPercentage = () => {
        return ((currentQuestion + 1) / quiz.questions.length) * 100;
    };

    const getAnsweredCount = () => {
        return Object.keys(answers).length;
    };

    if (loading) {
        return (
            <div className="quiz-loading">
                <div className="loading-animation">
                    <div className="quiz-icon">📝</div>
                    <h3>Loading Quiz...</h3>
                    <div className="loading-bar">
                        <div className="loading-progress"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!quiz) {
        return (
            <div className="quiz-error">
                <h3>Quiz not found</h3>
                <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            </div>
        );
    }

    if (!quizStarted) {
        return (
            <div className="quiz-start-screen">
                <div className="quiz-intro-card">
                    <div className="quiz-header">
                        <div className="quiz-icon-large">🎯</div>
                        <h1>{quiz.title}</h1>
                        <p className="quiz-description">{quiz.description}</p>
                    </div>

                    <div className="quiz-details">
                        <div className="detail-item">
                            <div className="detail-icon">📝</div>
                            <div className="detail-content">
                                <span className="detail-label">Questions</span>
                                <span className="detail-value">{quiz.questions.length}</span>
                            </div>
                        </div>

                        <div className="detail-item">
                            <div className="detail-icon">⏰</div>
                            <div className="detail-content">
                                <span className="detail-label">Time Limit</span>
                                <span className="detail-value">{quiz.timeLimit} minutes</span>
                            </div>
                        </div>

                        <div className="detail-item">
                            <div className="detail-icon">🎯</div>
                            <div className="detail-content">
                                <span className="detail-label">Passing Score</span>
                                <span className="detail-value">{quiz.passingScore}%</span>
                            </div>
                        </div>

                        <div className="detail-item">
                            <div className="detail-icon">📊</div>
                            <div className="detail-content">
                                <span className="detail-label">Category</span>
                                <span className="detail-value">{quiz.category}</span>
                            </div>
                        </div>
                    </div>

                    <div className="quiz-instructions">
                        <h3>Instructions</h3>
                        <ul>
                            <li>Read each question carefully before selecting your answer</li>
                            <li>You can navigate between questions using the navigation buttons</li>
                            <li>Make sure to submit before time runs out</li>
                            <li>You can change your answers before final submission</li>
                        </ul>
                    </div>

                    <button className="start-quiz-btn" onClick={startQuiz}>
                        <span>Start Quiz</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </button>
                </div>
            </div>
        );
    }

    const currentQ = quiz.questions[currentQuestion];

    return (
        <div className="quiz-interface">
            {/* Quiz Header */}
            <div className="quiz-header-bar">
                <div className="quiz-progress-section">
                    <div className="progress-info">
                        <span className="question-counter">
                            Question {currentQuestion + 1} of {quiz.questions.length}
                        </span>
                        <div className="progress-bar">
                            <div 
                                className="progress-fill" 
                                style={{ width: `${getProgressPercentage()}%` }}
                            ></div>
                        </div>
                    </div>
                </div>

                <div className="quiz-timer">
                    <div className="timer-icon">⏱️</div>
                    <span className={`timer-text ${timeLeft < 300 ? 'warning' : ''}`}>
                        {formatTime(timeLeft)}
                    </span>
                </div>
            </div>

            {/* Question Content */}
            <div className="question-container">
                <div className="question-card">
                    <div className="question-header">
                        <h2 className="question-text">{currentQ.questionText}</h2>
                        {currentQ.difficulty && (
                            <span className={`difficulty-badge ${currentQ.difficulty.toLowerCase()}`}>
                                {currentQ.difficulty}
                            </span>
                        )}
                    </div>

                    <div className="options-container">
                        {currentQ.options.map((option, index) => {
                            const optionKey = currentQ.questionType === 'multiple-choice' ? index : option;
                            const isSelected = answers[currentQuestion] === optionKey;
                            
                            return (
                                <button
                                    key={index}
                                    className={`option-button ${isSelected ? 'selected' : ''}`}
                                    onClick={() => handleAnswerSelect(currentQuestion, optionKey)}
                                >
                                    <div className="option-indicator">
                                        <span className="option-letter">
                                            {String.fromCharCode(65 + index)}
                                        </span>
                                        <div className={`option-circle ${isSelected ? 'filled' : ''}`}>
                                            {isSelected && <div className="option-check">✓</div>}
                                        </div>
                                    </div>
                                    <span className="option-text">{option}</span>
                                </button>
                            );
                        })}
                    </div>

                    {answers[currentQuestion] !== undefined && (
                        <div className="answer-feedback">
                            <div className="feedback-icon">✅</div>
                            <span>Answer selected</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <div className="quiz-navigation">
                <div className="nav-buttons">
                    <button 
                        className="nav-btn prev-btn" 
                        onClick={prevQuestion}
                        disabled={currentQuestion === 0}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Previous
                    </button>

                    {currentQuestion === quiz.questions.length - 1 ? (
                        <button 
                            className="submit-btn" 
                            onClick={handleSubmitQuiz}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
                        </button>
                    ) : (
                        <button 
                            className="nav-btn next-btn" 
                            onClick={nextQuestion}
                        >
                            Next
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </button>
                    )}
                </div>

                {/* Question Overview */}
                <div className="question-overview">
                    <div className="overview-header">
                        <span>Progress: {getAnsweredCount()}/{quiz.questions.length} answered</span>
                    </div>
                    <div className="question-dots">
                        {quiz.questions.map((_, index) => (
                            <button
                                key={index}
                                className={`question-dot ${index === currentQuestion ? 'current' : ''} ${answers[index] !== undefined ? 'answered' : ''}`}
                                onClick={() => goToQuestion(index)}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuizInterface;