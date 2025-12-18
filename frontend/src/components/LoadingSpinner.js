// src/components/LoadingSpinner.js
import React from 'react';

const LoadingSpinner = ({ message = "Loading...", size = "medium" }) => {
    const sizeClass = {
        small: "spinner-sm",
        medium: "spinner-md", 
        large: "spinner-lg"
    }[size];

    return (
        <div className="loading-spinner">
            <div className={`spinner ${sizeClass}`}></div>
            <p className="loading-message">{message}</p>
        </div>
    );
};

export default LoadingSpinner;