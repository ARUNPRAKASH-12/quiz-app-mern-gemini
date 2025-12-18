// src/pages/CreateQuiz.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { geminiAPI, quizAPI } from '../services/api';
import { toast } from 'react-toastify';
import './CreateQuiz.css';

const CreateQuiz = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [generatingQuestions, setGeneratingQuestions] = useState(false);
    const [mode, setMode] = useState('ai'); // 'ai' or 'manual'
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Technology',
        topic: '',
        difficulty: 'medium',
        numQuestions: 5,
        timeLimit: 15,
        passingScore: 60
    });

    const [generatedQuestions, setGeneratedQuestions] = useState([]);

    const categories = [
        'Technology',
        'Science',
        'Mathematics',
        'History',
        'Geography',
        'Literature',
        'General',
        'Sports',
        'Art',
        'Music'
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleGenerateQuestions = async () => {
        if (!formData.topic) {
            toast.error('Please enter a topic');
            return;
        }

        try {
            setGeneratingQuestions(true);
            const response = await geminiAPI.generateQuestions({
                topic: formData.topic,
                difficulty: formData.difficulty,
                numQuestions: formData.numQuestions,
                questionType: 'multiple-choice'
            });

            setGeneratedQuestions(response.data.data);
            toast.success('Questions generated successfully!');
        } catch (error) {
            console.error('Error generating questions:', error);
            
            const errorData = error.response?.data || {};
            
            if (error.response?.status === 503) {
                // API Key issues
                toast.error('⚠️ Cannot generate questions - API key issue! See console.', { duration: 10000 });
                
                console.error('\n' + '='.repeat(80));
                console.error('❌ GEMINI API KEY PROBLEM');
                console.error('='.repeat(80));
                console.error('\n' + errorData.message);
                
                if (errorData.error === 'INVALID_API_KEY' || errorData.error === 'NO_API_KEY') {
                    console.error('\n📝 HOW TO FIX:');
                    console.error('\n1. Open this link in a new tab:');
                    console.error('   https://aistudio.google.com/app/apikey');
                    console.error('\n2. Sign in with your Google account');
                    console.error('\n3. Click "Create API Key" button');
                    console.error('\n4. Copy the ENTIRE key that appears');
                    console.error('\n5. Open file: backend/.env');
                    console.error('\n6. Find line: GEMINI_API_KEY=YOUR_NEW_KEY_HERE');
                    console.error('\n7. Replace YOUR_NEW_KEY_HERE with your actual key');
                    console.error('\n8. Save the file (backend will restart automatically)');
                    console.error('\n9. Try generating questions again!');
                }
                
                if (errorData.solution) {
                    console.error('\n📋 DETAILED STEPS:');
                    Object.entries(errorData.solution).forEach(([key, value]) => {
                        console.error(`   ${key}: ${value}`);
                    });
                }
                
                console.error('\n' + '='.repeat(80) + '\n');
                
                // Show alert with link
                alert('⚠️ API Key Required!\n\n' +
                      'To create AI quizzes, you need a FREE Gemini API key.\n\n' +
                      'Step 1: Visit https://aistudio.google.com/app/apikey\n' +
                      'Step 2: Create a new API key (it\'s FREE)\n' +
                      'Step 3: Add it to backend/.env file\n\n' +
                      'Check the browser console (F12) for detailed instructions!');
                      
            } else if (error.response?.status === 429) {
                toast.error('⏰ Rate limit exceeded. Please wait a moment and try again.');
            } else {
                toast.error(errorData.message || 'Failed to generate questions. Check console for details.');
            }
        } finally {
            setGeneratingQuestions(false);
        }
    };

    const handleCreateQuiz = async () => {
        if (!formData.title || !formData.topic) {
            toast.error('Please fill in all required fields');
            return;
        }

        if (mode === 'ai' && generatedQuestions.length === 0) {
            toast.error('Please generate questions first');
            return;
        }

        try {
            setLoading(true);

            if (mode === 'ai') {
                // Create quiz with pre-generated questions
                const quizData = {
                    title: formData.title,
                    description: formData.description,
                    category: formData.category,
                    questions: generatedQuestions,
                    timeLimit: parseInt(formData.timeLimit),
                    passingScore: parseInt(formData.passingScore)
                };

                await quizAPI.createQuiz(quizData);
                toast.success('AI-powered quiz created successfully!');
            } else {
                // Create AI quiz directly (alternative method)
                await geminiAPI.createAIQuiz({
                    title: formData.title,
                    description: formData.description,
                    category: formData.category,
                    topic: formData.topic,
                    difficulty: formData.difficulty,
                    numQuestions: parseInt(formData.numQuestions),
                    timeLimit: parseInt(formData.timeLimit)
                });
                toast.success('AI-powered quiz created successfully!');
            }

            navigate('/quizzes');
        } catch (error) {
            console.error('Error:', error);
            
            const errorData = error.response?.data || {};
            
            if (error.response?.status === 503) {
                if (errorData.error === 'INVALID_API_KEY') {
                    toast.error('❌ API Key Invalid! Check console for instructions.', { duration: 8000 });
                    
                    console.error('\n' + '='.repeat(80));
                    console.error('❌ GEMINI API KEY ISSUE');
                    console.error('='.repeat(80));
                    console.error(errorData.message);
                    if (errorData.solution) {
                        console.error('\n📝 FIX:');
                        Object.entries(errorData.solution).forEach(([key, value]) => {
                            console.error(`   ${key}: ${value}`);
                        });
                    }
                    console.error('\n' + '='.repeat(80));
                } else {
                    toast.error('AI service unavailable. Check API key in backend/.env');
                }
            } else {
                toast.error(error.response?.data?.message || 'Failed to create quiz. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleQuestionEdit = (index, field, value) => {
        const updatedQuestions = [...generatedQuestions];
        if (field === 'options') {
            updatedQuestions[index].options = value;
        } else {
            updatedQuestions[index][field] = value;
        }
        setGeneratedQuestions(updatedQuestions);
    };

    const handleOptionEdit = (questionIndex, optionIndex, value) => {
        const updatedQuestions = [...generatedQuestions];
        updatedQuestions[questionIndex].options[optionIndex] = value;
        setGeneratedQuestions(updatedQuestions);
    };

    const handleDeleteQuestion = (index) => {
        const updatedQuestions = generatedQuestions.filter((_, i) => i !== index);
        setGeneratedQuestions(updatedQuestions);
    };

    return (
        <div className="create-quiz-container">
            <div className="create-quiz-header">
                <h1>🤖 Create AI-Powered Quiz</h1>
                <p>Let Gemini AI generate quiz questions for you!</p>
            </div>

            <div className="create-quiz-card">
                {/* Mode Selection */}
                <div className="mode-selection">
                    <button
                        className={`mode-btn ${mode === 'ai' ? 'active' : ''}`}
                        onClick={() => setMode('ai')}
                    >
                        🤖 AI Generate & Review
                    </button>
                    <button
                        className={`mode-btn ${mode === 'manual' ? 'active' : ''}`}
                        onClick={() => setMode('manual')}
                    >
                        ⚡ Quick AI Create
                    </button>
                </div>

                {/* Quiz Basic Information */}
                <div className="form-section">
                    <h2>Quiz Information</h2>
                    
                    <div className="form-group">
                        <label>Quiz Title *</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g., JavaScript Fundamentals Quiz"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Brief description of the quiz..."
                            rows="3"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Category *</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Difficulty</label>
                            <select
                                name="difficulty"
                                value={formData.difficulty}
                                onChange={handleChange}
                            >
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Topic *</label>
                        <input
                            type="text"
                            name="topic"
                            value={formData.topic}
                            onChange={handleChange}
                            placeholder="e.g., React Hooks, World War II, Algebra..."
                            required
                        />
                        <small>Enter the specific topic you want questions about</small>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Number of Questions</label>
                            <input
                                type="number"
                                name="numQuestions"
                                value={formData.numQuestions}
                                onChange={handleChange}
                                min="3"
                                max="20"
                            />
                        </div>

                        <div className="form-group">
                            <label>Time Limit (minutes)</label>
                            <input
                                type="number"
                                name="timeLimit"
                                value={formData.timeLimit}
                                onChange={handleChange}
                                min="5"
                                max="120"
                            />
                        </div>

                        <div className="form-group">
                            <label>Passing Score (%)</label>
                            <input
                                type="number"
                                name="passingScore"
                                value={formData.passingScore}
                                onChange={handleChange}
                                min="0"
                                max="100"
                            />
                        </div>
                    </div>
                </div>

                {/* AI Mode: Generate and Review */}
                {mode === 'ai' && (
                    <div className="form-section">
                        <h2>Generate Questions</h2>
                        <button
                            className="generate-btn"
                            onClick={handleGenerateQuestions}
                            disabled={generatingQuestions || !formData.topic}
                        >
                            {generatingQuestions ? (
                                <>
                                    <span className="spinner-small"></span>
                                    Generating Questions...
                                </>
                            ) : (
                                <>
                                    ✨ Generate Questions with AI
                                </>
                            )}
                        </button>

                        {/* Display Generated Questions */}
                        {generatedQuestions.length > 0 && (
                            <div className="generated-questions">
                                <h3>Generated Questions ({generatedQuestions.length})</h3>
                                <p className="hint">You can review and edit the questions before creating the quiz</p>
                                
                                {generatedQuestions.map((question, qIndex) => (
                                    <div key={qIndex} className="question-preview">
                                        <div className="question-header">
                                            <span className="question-number">Question {qIndex + 1}</span>
                                            <button
                                                className="delete-question-btn"
                                                onClick={() => handleDeleteQuestion(qIndex)}
                                            >
                                                🗑️ Delete
                                            </button>
                                        </div>

                                        <div className="question-edit">
                                            <label>Question Text:</label>
                                            <textarea
                                                value={question.questionText}
                                                onChange={(e) => handleQuestionEdit(qIndex, 'questionText', e.target.value)}
                                                rows="2"
                                            />
                                        </div>

                                        <div className="options-edit">
                                            <label>Options:</label>
                                            {question.options.map((option, oIndex) => (
                                                <div key={oIndex} className="option-input">
                                                    <span>{String.fromCharCode(65 + oIndex)}.</span>
                                                    <input
                                                        type="text"
                                                        value={option}
                                                        onChange={(e) => handleOptionEdit(qIndex, oIndex, e.target.value)}
                                                    />
                                                    {option === question.correctAnswer && (
                                                        <span className="correct-badge">✓ Correct</span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                        <div className="question-edit">
                                            <label>Correct Answer:</label>
                                            <select
                                                value={question.correctAnswer}
                                                onChange={(e) => handleQuestionEdit(qIndex, 'correctAnswer', e.target.value)}
                                            >
                                                {question.options.map((option, i) => (
                                                    <option key={i} value={option}>{option}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="question-edit">
                                            <label>Explanation:</label>
                                            <textarea
                                                value={question.explanation}
                                                onChange={(e) => handleQuestionEdit(qIndex, 'explanation', e.target.value)}
                                                rows="2"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="form-actions">
                    <button
                        className="cancel-btn"
                        onClick={() => navigate('/quizzes')}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        className="create-btn"
                        onClick={handleCreateQuiz}
                        disabled={loading || (mode === 'ai' && generatedQuestions.length === 0)}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-small"></span>
                                Creating Quiz...
                            </>
                        ) : (
                            <>
                                🎯 Create Quiz
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateQuiz;
