// routes/quiz.js
const express = require('express');
const {
    getAllQuizzes,
    getQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    submitQuiz,
    getUserResults,
    getQuizLeaderboard
} = require('../controllers/quizController');
const { protect, restrictTo, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', optionalAuth, getAllQuizzes);
router.get('/:id', protect, getQuizById);
router.get('/:id/leaderboard', protect, getQuizLeaderboard);

// Protected routes
router.use(protect); // Protect all routes after this middleware

router.post('/', createQuiz);
router.post('/submit', submitQuiz);
router.get('/user/results', getUserResults);

router
    .route('/:id')
    .put(updateQuiz)
    .delete(deleteQuiz);

module.exports = router;