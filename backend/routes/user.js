// routes/user.js
const express = require('express');
const {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword,
    getAllUsers,
    updateUserStatus,
    deleteAccount,
    getUserStats
} = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.use(protect); // Protect all routes after this middleware

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.delete('/delete-account', deleteAccount);
router.get('/stats', getUserStats);

// Admin only routes
router.use(restrictTo('admin'));
router.get('/', getAllUsers);
router.put('/:userId/status', updateUserStatus);

module.exports = router;