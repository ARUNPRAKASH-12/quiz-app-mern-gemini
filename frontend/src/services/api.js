// src/services/api.js
import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 seconds timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            toast.error('Session expired. Please login again.');
            window.location.href = '/login';
        }
        
        if (error.response?.status === 403) {
            toast.error('Access denied. Insufficient permissions.');
        }
        
        if (error.response?.status >= 500) {
            toast.error('Server error. Please try again later.');
        }
        
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    login: (credentials) => api.post('/user/login', credentials),
    register: (userData) => api.post('/user/register', userData),
    getProfile: () => api.get('/user/profile'),
    updateProfile: (profileData) => api.put('/user/profile', profileData),
    changePassword: (passwordData) => api.put('/user/change-password', passwordData),
    deleteAccount: () => api.delete('/user/delete-account'),
    getUserStats: () => api.get('/user/stats'),
    getAllUsers: (params) => api.get('/user', { params }),
    updateUserStatus: (userId, statusData) => api.put(`/user/${userId}/status`, statusData),
};

// Quiz API
export const quizAPI = {
    getAllQuizzes: (params) => api.get('/quiz', { params }),
    getQuizById: (id) => api.get(`/quiz/${id}`),
    createQuiz: (quizData) => api.post('/quiz', quizData),
    updateQuiz: (id, quizData) => api.put(`/quiz/${id}`, quizData),
    deleteQuiz: (id) => api.delete(`/quiz/${id}`),
    submitQuiz: (quizData) => api.post('/quiz/submit', quizData),
    getUserResults: () => api.get('/quiz/user/results'),
    getLeaderboard: (quizId, params) => api.get(`/quiz/${quizId}/leaderboard`, { params }),
};

// Gemini AI API
export const geminiAPI = {
    generateQuestions: (data) => api.post('/gemini/generate-questions', data),
    generateFeedback: (resultId) => api.post('/gemini/generate-feedback', { resultId }),
    createAIQuiz: (data) => api.post('/gemini/create-quiz', data),
    getQuizSuggestions: (quizId) => api.get(`/gemini/suggestions/${quizId}`),
};

// Health check
export const healthAPI = {
    check: () => api.get('/health'),
};

export default api;