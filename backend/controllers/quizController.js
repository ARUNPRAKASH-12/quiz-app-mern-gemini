// controllers/quizController.js
const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const { GoogleGenAI } = require('@google/genai');
const OpenAI = require('openai');
const { CohereClient } = require('cohere-ai');

// Determine which AI provider to use
const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini';

// Initialize Gemini AI with new SDK
let geminiAI = null;
try {
    if (AI_PROVIDER === 'gemini' && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'YOUR_NEW_KEY_HERE') {
        geminiAI = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
    }
} catch (error) {
    console.error('Failed to initialize Gemini AI in quizController:', error.message);
}

// Initialize DeepSeek AI
let deepseekAI = null;
try {
    if (AI_PROVIDER === 'deepseek' && process.env.DEEPSEEK_API_KEY) {
        deepseekAI = new OpenAI({
            apiKey: process.env.DEEPSEEK_API_KEY,
            baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com'
        });
    }
} catch (error) {
    console.error('Failed to initialize DeepSeek AI in quizController:', error.message);
}

// Initialize Cohere AI
let cohereAI = null;
try {
    if (AI_PROVIDER === 'cohere' && process.env.COHERE_API_KEY) {
        cohereAI = new CohereClient({
            token: process.env.COHERE_API_KEY
        });
    }
} catch (error) {
    console.error('Failed to initialize Cohere AI in quizController:', error.message);
}

// Get all quizzes
exports.getAllQuizzes = async (req, res) => {
    try {
        const { category, difficulty, page = 1, limit = 10 } = req.query;
        
        // Build filter object
        const filter = { isActive: true, isPublic: true };
        if (category) filter.category = new RegExp(category, 'i');
        
        const quizzes = await Quiz.find(filter)
            .populate('createdBy', 'username firstName lastName')
            .select('-questions.correctAnswer -questions.explanation')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Quiz.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: quizzes,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching quizzes',
            error: error.message
        });
    }
};

// Get single quiz by ID
exports.getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id)
            .populate('createdBy', 'username firstName lastName');

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Remove correct answers and explanations for regular users
        if (req.user.role !== 'admin' && req.user._id.toString() !== quiz.createdBy._id.toString()) {
            quiz.questions.forEach(question => {
                question.correctAnswer = undefined;
                question.explanation = undefined;
            });
        }

        res.status(200).json({
            success: true,
            data: quiz
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching quiz',
            error: error.message
        });
    }
};

// Create new quiz
exports.createQuiz = async (req, res) => {
    try {
        console.log('Creating quiz with data:', {
            title: req.body.title,
            category: req.body.category,
            questionCount: req.body.questions?.length,
            userId: req.user?._id
        });

        const quizData = {
            ...req.body,
            createdBy: req.user._id
        };

        const quiz = await Quiz.create(quizData);

        console.log('Quiz created successfully:', quiz._id);

        res.status(201).json({
            success: true,
            message: 'Quiz created successfully',
            data: quiz
        });
    } catch (error) {
        console.error('Error creating quiz:', error);
        console.error('Validation errors:', error.errors);
        
        res.status(400).json({
            success: false,
            message: 'Error creating quiz',
            error: error.message,
            details: error.errors ? Object.keys(error.errors).map(key => ({
                field: key,
                message: error.errors[key].message
            })) : []
        });
    }
};

// Update quiz
exports.updateQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Check if user owns the quiz or is admin
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this quiz'
            });
        }

        const updatedQuiz = await Quiz.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Quiz updated successfully',
            data: updatedQuiz
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error updating quiz',
            error: error.message
        });
    }
};

// Delete quiz
exports.deleteQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Check if user owns the quiz or is admin
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this quiz'
            });
        }

        await Quiz.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Quiz deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting quiz',
            error: error.message
        });
    }
};

// Submit quiz answers
exports.submitQuiz = async (req, res) => {
    try {
        const { quizId, answers, timeSpent } = req.body;

        console.log('Submit quiz request:', { quizId, answersCount: answers?.length, timeSpent });

        if (!req.user || !req.user._id) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }

        if (!quizId) {
            return res.status(400).json({
                success: false,
                message: 'Quiz ID is required'
            });
        }

        if (!answers || !Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: 'Answers must be an array'
            });
        }

        const quiz = await Quiz.findById(quizId);
        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Check if user has exceeded max attempts
        const previousAttempts = await Result.countDocuments({
            user: req.user._id,
            quiz: quizId
        });

        console.log('Attempts check:', { previousAttempts, maxAttempts: quiz.maxAttempts });

        if (previousAttempts >= quiz.maxAttempts) {
            console.log('Maximum attempts exceeded!');
            return res.status(400).json({
                success: false,
                message: `Maximum attempts exceeded. You have already taken this quiz ${previousAttempts} time(s). Maximum allowed: ${quiz.maxAttempts}`
            });
        }

        // Convert answers array to object if needed
        let answersObj = {};
        if (Array.isArray(answers)) {
            answers.forEach((answer, idx) => {
                // Support both formats: {questionId, selectedAnswer} and {questionIndex, selectedOption}
                if (answer.questionId && answer.selectedAnswer !== undefined) {
                    // Find the question index by questionId
                    const questionIndex = quiz.questions.findIndex(q => q._id.toString() === answer.questionId.toString());
                    if (questionIndex !== -1) {
                        answersObj[questionIndex] = answer.selectedAnswer;
                    }
                } else if (answer.questionIndex !== undefined && answer.selectedOption !== undefined) {
                    answersObj[answer.questionIndex] = answer.selectedOption;
                }
            });
        } else {
            answersObj = answers;
        }

        // Calculate score
        let correctAnswers = 0;
        let totalPoints = 0;
        const processedAnswers = [];

        quiz.questions.forEach((question, index) => {
            const userAnswer = answersObj[index];
            let isCorrect = false;
            
            if (userAnswer !== undefined) {
                // Check if userAnswer is an index (number or numeric string) for multiple-choice
                if (question.questionType === 'multiple-choice' && question.options && question.options.length > 0) {
                    const answerIndex = parseInt(userAnswer);
                    if (!isNaN(answerIndex) && answerIndex >= 0 && answerIndex < question.options.length) {
                        // User selected by index, compare with correctAnswer text
                        const selectedOptionText = question.options[answerIndex];
                        isCorrect = selectedOptionText === question.correctAnswer;
                    } else {
                        // User selected by text, compare directly
                        isCorrect = String(userAnswer) === String(question.correctAnswer);
                    }
                } else {
                    // For other question types, compare directly
                    isCorrect = String(userAnswer) === String(question.correctAnswer);
                }
            }
            
            if (isCorrect) {
                correctAnswers++;
                totalPoints += question.points;
            }

            processedAnswers.push({
                questionId: question._id,
                selectedAnswer: userAnswer !== undefined ? userAnswer : null,
                isCorrect,
                points: isCorrect ? question.points : 0
            });
        });

        const percentage = (correctAnswers / quiz.questions.length) * 100;
        const passed = percentage >= quiz.passingScore;

        // Calculate time
        const now = new Date();
        const timeStartedDate = new Date(now.getTime() - (timeSpent * 1000));
        const totalTimeSpentSeconds = timeSpent || 0;

        console.log('Creating result with data:', {
            correctAnswers,
            totalQuestions: quiz.questions.length,
            totalPoints,
            maxPossiblePoints: quiz.totalPoints,
            percentage,
            passed,
            timeSpentReceived: timeSpent,
            totalTimeSpentSeconds
        });

        // Create result record
        const result = await Result.create({
            user: req.user._id,
            quiz: quizId,
            answers: processedAnswers,
            score: totalPoints,
            percentage,
            totalQuestions: quiz.questions.length,
            correctAnswers,
            totalPoints,
            maxPossiblePoints: quiz.totalPoints,
            timeStarted: timeStartedDate,
            timeCompleted: now,
            totalTimeSpent: totalTimeSpentSeconds,
            passed,
            attemptNumber: previousAttempts + 1
        });

        // Update user statistics
        const User = require('../models/User');
        const user = await User.findById(req.user._id);
        if (user) {
            await user.updateStatistics(percentage, result.totalTimeSpent / 60);
        }

        // Convert to JSON to include virtuals like 'grade'
        const resultJSON = result.toJSON();
        
        console.log('Quiz submitted - Result data:', {
            correctAnswers,
            totalQuestions: quiz.questions.length,
            percentage,
            totalTimeSpent: totalTimeSpentSeconds
        });

        res.status(201).json({
            success: true,
            message: 'Quiz submitted successfully',
            resultId: result._id,
            data: {
                result: resultJSON,
                feedback: {
                    score: totalPoints,
                    percentage: Math.round(percentage * 100) / 100,
                    correctAnswers,
                    totalQuestions: quiz.questions.length,
                    passed,
                    grade: resultJSON.grade
                }
            }
        });
    } catch (error) {
        console.error('Submit Quiz Error:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error submitting quiz',
            error: error.message
        });
    }
};

// Get quiz results for a user
exports.getUserResults = async (req, res) => {
    try {
        const results = await Result.find({ user: req.user._id })
            .populate({
                path: 'quiz',
                select: 'title category',
                options: { strictPopulate: false }
            })
            .sort({ createdAt: -1 })
            .lean();

        // Filter out results where quiz was deleted
        const validResults = results.filter(result => result.quiz !== null);

        res.status(200).json({
            success: true,
            data: validResults
        });
    } catch (error) {
        console.error('Get User Results Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching results',
            error: error.message
        });
    }
};

// Get leaderboard for a quiz
exports.getQuizLeaderboard = async (req, res) => {
    try {
        const { quizId } = req.params;
        const { limit = 10 } = req.query;

        const leaderboard = await Result.find({ quiz: quizId })
            .populate('user', 'username firstName lastName avatar')
            .sort({ score: -1, totalTimeSpent: 1 })
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            data: leaderboard
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching leaderboard',
            error: error.message
        });
    }
};