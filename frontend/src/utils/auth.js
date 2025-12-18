// src/utils/auth.js

// Token management
export const getToken = () => {
    return localStorage.getItem('token');
};

export const setToken = (token) => {
    localStorage.setItem('token', token);
};

export const removeToken = () => {
    localStorage.removeItem('token');
};

// Check if user is authenticated
export const isAuthenticated = () => {
    const token = getToken();
    if (!token) return false;
    
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp > Date.now() / 1000;
    } catch (error) {
        return false;
    }
};

// Get user role from token
export const getUserRole = () => {
    const token = getToken();
    if (!token) return null;
    
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.role;
    } catch (error) {
        return null;
    }
};

// Format user display name
export const formatUserName = (user) => {
    if (!user) return 'Anonymous';
    if (user.firstName && user.lastName) {
        return `${user.firstName} ${user.lastName}`;
    }
    return user.username || user.email || 'User';
};

// Calculate time ago
export const timeAgo = (date) => {
    const now = new Date();
    const diffTime = Math.abs(now - new Date(date));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
};

// Format quiz duration
export const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
    }
    if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
};

// Get grade color
export const getGradeColor = (grade) => {
    const colors = {
        'A': '#10b981', // green
        'B': '#3b82f6', // blue
        'C': '#f59e0b', // yellow
        'D': '#ef4444', // red
        'F': '#6b7280'  // gray
    };
    return colors[grade] || colors['F'];
};

// Get difficulty color
export const getDifficultyColor = (difficulty) => {
    const colors = {
        'easy': '#10b981',    // green
        'medium': '#f59e0b',  // yellow
        'hard': '#ef4444'     // red
    };
    return colors[difficulty] || colors['medium'];
};

// Validate email format
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Validate password strength
export const validatePassword = (password) => {
    const errors = [];
    
    if (password.length < 6) {
        errors.push('Password must be at least 6 characters long');
    }
    
    if (!/(?=.*[a-z])/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/(?=.*[A-Z])/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/(?=.*\d)/.test(password)) {
        errors.push('Password must contain at least one number');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

// Local storage helpers
export const setUserPreferences = (preferences) => {
    localStorage.setItem('userPreferences', JSON.stringify(preferences));
};

export const getUserPreferences = () => {
    try {
        const prefs = localStorage.getItem('userPreferences');
        return prefs ? JSON.parse(prefs) : null;
    } catch (error) {
        return null;
    }
};

export const clearUserData = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userPreferences');
    localStorage.removeItem('quizProgress');
};