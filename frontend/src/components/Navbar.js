// src/components/Navbar.js
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
        setIsMenuOpen(false);
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    <span className="logo-icon">🧠</span>
                    QuizMaster AI
                </Link>

                <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
                    {isAuthenticated ? (
                        <>
                            <Link 
                                to="/dashboard" 
                                className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Dashboard
                            </Link>
                            <Link 
                                to="/quizzes" 
                                className={`navbar-link ${isActive('/quizzes') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Quizzes
                            </Link>
                            <Link 
                                to="/profile" 
                                className={`navbar-link ${isActive('/profile') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Profile
                            </Link>
                            {user?.role === 'admin' && (
                                <Link 
                                    to="/admin" 
                                    className={`navbar-link ${isActive('/admin') ? 'active' : ''}`}
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Admin
                                </Link>
                            )}
                            <div className="navbar-user">
                                <span className="user-greeting">
                                    Hello, {user?.firstName || user?.username || 'User'}!
                                </span>
                                <button 
                                    onClick={handleLogout}
                                    className="logout-btn"
                                >
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link 
                                to="/login" 
                                className={`navbar-link ${isActive('/login') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Login
                            </Link>
                            <Link 
                                to="/register" 
                                className="navbar-link register-btn"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>

                <button 
                    className="mobile-menu-btn"
                    onClick={toggleMenu}
                    aria-label="Toggle mobile menu"
                >
                    <span className={`hamburger ${isMenuOpen ? 'active' : ''}`}>
                        <span></span>
                        <span></span>
                        <span></span>
                    </span>
                </button>
            </div>
        </nav>
    );
};

export default Navbar;