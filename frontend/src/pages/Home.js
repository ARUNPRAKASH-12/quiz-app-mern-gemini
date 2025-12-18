// src/pages/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Home.css';

const Home = () => {
    const { isAuthenticated, user } = useAuth();

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="container">
                    <div className="hero-content">
                        <h1 className="hero-title">
                            Master Your Knowledge with
                            <span className="gradient-text"> AI-Powered Quizzes</span>
                        </h1>
                        <p className="hero-description">
                            Experience the future of learning with our intelligent quiz platform. 
                            Create, take, and analyze quizzes powered by Google's Gemini AI for 
                            personalized learning experiences.
                        </p>
                        <div className="hero-actions">
                            {isAuthenticated ? (
                                <div className="authenticated-actions">
                                    <Link to="/quizzes" className="btn btn-primary btn-lg">
                                        Explore Quizzes
                                    </Link>
                                    <Link to="/results" className="btn btn-secondary btn-lg">
                                        View My Results
                                    </Link>
                                </div>
                            ) : (
                                <div className="guest-actions">
                                    <Link to="/register" className="btn btn-primary btn-lg">
                                        Get Started Free
                                    </Link>
                                    <Link to="/login" className="btn btn-secondary btn-lg">
                                        Sign In
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="hero-image">
                        <div className="hero-graphic">
                            <div className="floating-card card-1">
                                <div className="card-header">🧠 AI-Generated</div>
                                <div className="card-body">Smart questions tailored to your level</div>
                            </div>
                            <div className="floating-card card-2">
                                <div className="card-header">📊 Analytics</div>
                                <div className="card-body">Track your progress with detailed insights</div>
                            </div>
                            <div className="floating-card card-3">
                                <div className="card-header">🎯 Personalized</div>
                                <div className="card-body">Adaptive learning powered by AI</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <div className="container">
                    <h2 className="section-title">Why Choose QuizMaster AI?</h2>
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">🤖</div>
                            <h3>AI-Powered Generation</h3>
                            <p>Create unlimited quizzes on any topic using Google's advanced Gemini AI technology.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">📈</div>
                            <h3>Smart Analytics</h3>
                            <p>Get detailed insights into your performance with AI-generated feedback and suggestions.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">🎨</div>
                            <h3>Beautiful Interface</h3>
                            <p>Enjoy a modern, responsive design that works perfectly on all your devices.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">🏆</div>
                            <h3>Progress Tracking</h3>
                            <p>Monitor your learning journey with comprehensive statistics and achievements.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">👥</div>
                            <h3>Community</h3>
                            <p>Join a community of learners and compete on leaderboards.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">⚡</div>
                            <h3>Real-time Results</h3>
                            <p>Get instant feedback and scores as soon as you complete a quiz.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="stats-section">
                <div className="container">
                    <div className="stats-grid">
                        <div className="stat-item">
                            <div className="stat-number">10K+</div>
                            <div className="stat-label">Questions Generated</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-number">1K+</div>
                            <div className="stat-label">Active Users</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-number">50+</div>
                            <div className="stat-label">Categories</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-number">98%</div>
                            <div className="stat-label">Satisfaction Rate</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Ready to Start Learning?</h2>
                        <p>Join thousands of learners who are already improving their knowledge with AI-powered quizzes.</p>
                        {!isAuthenticated && (
                            <Link to="/register" className="btn btn-primary btn-lg">
                                Create Free Account
                            </Link>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;