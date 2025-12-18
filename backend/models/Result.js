// models/Result.js
const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    selectedAnswer: {
        type: mongoose.Schema.Types.Mixed,
        required: false,
        default: null
    },
    isCorrect: {
        type: Boolean,
        required: true
    },
    points: {
        type: Number,
        default: 0
    },
    timeSpent: {
        type: Number, // in seconds
        default: 0
    }
});

const resultSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    answers: [answerSchema],
    score: {
        type: Number,
        required: true,
        min: 0
    },
    percentage: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    totalQuestions: {
        type: Number,
        required: true
    },
    correctAnswers: {
        type: Number,
        required: true
    },
    totalPoints: {
        type: Number,
        required: true
    },
    maxPossiblePoints: {
        type: Number,
        required: true
    },
    timeStarted: {
        type: Date,
        required: true
    },
    timeCompleted: {
        type: Date,
        required: true
    },
    totalTimeSpent: {
        type: Number, // in seconds
        required: true
    },
    passed: {
        type: Boolean,
        required: true
    },
    attemptNumber: {
        type: Number,
        required: true,
        min: 1
    },
    feedback: {
        type: String,
        trim: true
    },
    aiGeneratedFeedback: {
        type: String,
        trim: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Compound index for user quiz attempts
resultSchema.index({ user: 1, quiz: 1, createdAt: -1 });
resultSchema.index({ quiz: 1, score: -1 });

// Virtual for grade calculation
resultSchema.virtual('grade').get(function() {
    if (this.percentage >= 90) return 'A';
    if (this.percentage >= 80) return 'B';
    if (this.percentage >= 70) return 'C';
    if (this.percentage >= 60) return 'D';
    return 'F';
});

module.exports = mongoose.model('Result', resultSchema);