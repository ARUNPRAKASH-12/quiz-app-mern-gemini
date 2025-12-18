// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import QuizList from './pages/QuizList';
import Quiz from './pages/Quiz';
import Results from './pages/Results';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import CreateQuiz from './pages/CreateQuiz';

// Styles
import './styles/App.css';

function App() {
    return (
        <AuthProvider>
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <div className="App">
                    <Navbar />
                    <main className="main-content">
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            
                            {/* Dashboard Route */}
                            <Route path="/dashboard" element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            } />
                            
                            {/* Protected Routes */}
                            <Route path="/quizzes" element={
                                <ProtectedRoute>
                                    <QuizList />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/create-quiz" element={
                                <ProtectedRoute>
                                    <CreateQuiz />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/quiz/:id" element={
                                <ProtectedRoute>
                                    <Quiz />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/results" element={
                                <ProtectedRoute>
                                    <Results />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/profile" element={
                                <ProtectedRoute>
                                    <Profile />
                                </ProtectedRoute>
                            } />
                            
                            {/* Admin Routes */}
                            <Route path="/admin" element={
                                <ProtectedRoute adminOnly>
                                    <AdminPanel />
                                </ProtectedRoute>
                            } />
                        </Routes>
                    </main>
                    
                    <ToastContainer
                        position="top-right"
                        autoClose={3000}
                        hideProgressBar={false}
                        newestOnTop={false}
                        closeOnClick
                        rtl={false}
                        pauseOnFocusLoss
                        draggable
                        pauseOnHover
                        theme="light"
                    />
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;