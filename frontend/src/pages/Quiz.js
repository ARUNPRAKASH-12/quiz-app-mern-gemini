// src/pages/Quiz.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizAPI } from '../services/api';
import { toast } from 'react-toastify';
import './Quiz.css';

const Quiz = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [quiz, setQuiz] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [quizStarted, setQuizStarted] = useState(false);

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
            const response = await quizAPI.getQuizById(id);
            setQuiz(response.data.data);
            setTimeLeft(response.data.data.timeLimit * 60); // Convert minutes to seconds
        } catch (error) {
            toast.error('Failed to load quiz');
            navigate('/quizzes');
        } finally {
            setLoading(false);
        }
    };

    const startQuiz = () => {
        setQuizStarted(true);
    };

    const handleAnswerSelect = (questionIndex, selectedOption) => {
        setAnswers(prev => ({
            ...prev,
            [questionIndex]: selectedOption
        }));
    };

    const handleNextQuestion = () => {
        if (currentQuestion < quiz.questions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
        }
    };

    const handlePreviousQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(prev => prev - 1);
        }
    };

    const handleSubmitQuiz = async () => {
        try {
            setSubmitting(true);
            
            const submissionData = {
                quizId: id,
                answers: Object.entries(answers).map(([questionIndex, selectedOption]) => ({
                    questionIndex: parseInt(questionIndex),
                    selectedOption,
                    question: quiz.questions[questionIndex]._id
                })),
                timeSpent: (quiz.timeLimit * 60) - timeLeft
            };

            const response = await quizAPI.submitQuiz(submissionData);
            
            // Extract result from response - backend returns { data: { result: {...}, feedback: {...} } }
            const resultData = response.data.data.result || response.data.data;
            
            console.log('Quiz submission response:', response.data);
            console.log('Result data being passed to Results page:', resultData);
            
            toast.success('Quiz submitted successfully!');
            navigate('/results', { 
                state: { 
                    result: resultData,
                    quiz: quiz 
                }
            });
        } catch (error) {
            toast.error('Failed to submit quiz');
        } finally {
            setSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const getProgressPercentage = () => {
        return ((currentQuestion + 1) / quiz.questions.length) * 100;
    };

    if (loading) {
        return (
            <div className="quiz-loading">
                <div className="spinner"></div>
                <p>Loading quiz...</p>
            </div>
        );
    }

    if (!quiz) {
        return (
            <div className="quiz-error">
                <h2>Quiz not found</h2>
                <button onClick={() => navigate('/quizzes')}>
                    Back to Quizzes
                </button>
            </div>
        );
    }

    if (!quizStarted) {
        return (
            <div className="quiz-start-container">
                <div className="quiz-start-card">
                    <h1>{quiz.title}</h1>
                    <p className="quiz-description">{quiz.description}</p>
                    
                    <div className="quiz-info">
                        <div className="info-item">
                            <span className="info-icon">📝</span>
                            <div>
                                <strong>{quiz.questions.length}</strong>
                                <p>Questions</p>
                            </div>
                        </div>
                        <div className="info-item">
                            <span className="info-icon">⏰</span>
                            <div>
                                <strong>{quiz.timeLimit}</strong>
                                <p>Minutes</p>
                            </div>
                        </div>
                        <div className="info-item">
                            <span className="info-icon">🎯</span>
                            <div>
                                <strong>{quiz.difficulty}</strong>
                                <p>Difficulty</p>
                            </div>
                        </div>
                    </div>

                    <div className="quiz-instructions">
                        <h3>Instructions:</h3>
                        <ul>
                            <li>Read each question carefully</li>
                            <li>Select the best answer for each question</li>
                            <li>You can navigate between questions</li>
                            <li>Your progress will be saved automatically</li>
                            <li>Submit before time runs out</li>
                        </ul>
                    </div>

                    <button onClick={startQuiz} className="start-quiz-btn">
                        Start Quiz
                    </button>
                </div>
            </div>
        );
    }

    const question = quiz.questions[currentQuestion];

    return (
        <div className="quiz-container">
            <div className="quiz-header">
                <div className="quiz-progress">
                    <div className="progress-bar">
                        <div 
                            className="progress-fill"
                            style={{ width: `${getProgressPercentage()}%` }}
                        ></div>
                    </div>
                    <span className="progress-text">
                        Question {currentQuestion + 1} of {quiz.questions.length}
                    </span>
                </div>
                
                <div className="quiz-timer">
                    <span className="timer-icon">⏰</span>
                    <span className={`timer-text ${timeLeft < 300 ? 'warning' : ''}`}>
                        {formatTime(timeLeft)}
                    </span>
                </div>
            </div>

            <div className="quiz-content">
                <div className="question-card">
                    <h2 className="question-text">{question.questionText}</h2>
                    
                    <div className="options-container">
                        {question.options.map((option, index) => (
                            <label 
                                key={index}
                                className={`option-label ${
                                    answers[currentQuestion] === index ? 'selected' : ''
                                }`}
                            >
                                <input
                                    type="radio"
                                    name={`question-${currentQuestion}`}
                                    value={index}
                                    checked={answers[currentQuestion] === index}
                                    onChange={() => handleAnswerSelect(currentQuestion, index)}
                                />
                                <span className="option-text">{option}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="quiz-navigation">
                    <button 
                        onClick={handlePreviousQuestion}
                        disabled={currentQuestion === 0}
                        className="nav-btn prev-btn"
                    >
                        ← Previous
                    </button>

                    <div className="question-indicators">
                        {quiz.questions.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentQuestion(index)}
                                className={`question-indicator ${
                                    index === currentQuestion ? 'current' : ''
                                } ${
                                    answers[index] !== undefined ? 'answered' : ''
                                }`}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>

                    {currentQuestion === quiz.questions.length - 1 ? (
                        <button 
                            onClick={handleSubmitQuiz}
                            disabled={submitting}
                            className="nav-btn submit-btn"
                        >
                            {submitting ? 'Submitting...' : 'Submit Quiz'}
                        </button>
                    ) : (
                        <button 
                            onClick={handleNextQuestion}
                            className="nav-btn next-btn"
                        >
                            Next →
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Quiz;