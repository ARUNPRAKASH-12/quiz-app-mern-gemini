// routes/gemini.js
const express = require('express');
const {
    generateQuestions,
    generateFeedback,
    createAIQuiz,
    getQuizSuggestions
} = require('../controllers/geminiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// AI-powered quiz generation
router.post('/generate-questions', generateQuestions);
router.post('/generate-feedback', generateFeedback);
router.post('/create-quiz', createAIQuiz);
router.get('/suggestions/:quizId', getQuizSuggestions);

module.exports = router;