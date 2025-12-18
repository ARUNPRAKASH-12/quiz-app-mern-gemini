// models/Quiz.js
const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: [true, 'Question text is required'],
        trim: true,
        minlength: [10, 'Question must be at least 10 characters long']
    },
    questionType: {
        type: String,
        enum: ['multiple-choice', 'true-false', 'fill-in-blank'],
        default: 'multiple-choice'
    },
    options: [{
        type: String,
        required: function() {
            return this.questionType === 'multiple-choice';
        }
    }],
    correctAnswer: {
        type: mongoose.Schema.Types.Mixed,
        required: [true, 'Correct answer is required']
    },
    explanation: {
        type: String,
        trim: true
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium'
    },
    points: {
        type: Number,
        default: 10,
        min: [1, 'Points must be at least 1']
    },
    tags: [String],
    generatedByAI: {
        type: Boolean,
        default: false
    }
});

const quizSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Quiz title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true
    },
    questions: [questionSchema],
    timeLimit: {
        type: Number, // in minutes
        default: 30,
        min: [1, 'Time limit must be at least 1 minute']
    },
    passingScore: {
        type: Number,
        default: 60, // percentage
        min: [0, 'Passing score cannot be negative'],
        max: [100, 'Passing score cannot exceed 100']
    },
    maxAttempts: {
        type: Number,
        default: 10,
        min: [1, 'Must allow at least 1 attempt']
    },
    isPublic: {
        type: Boolean,
        default: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    totalQuestions: {
        type: Number,
        default: function() {
            return this.questions.length;
        }
    },
    totalPoints: {
        type: Number,
        default: function() {
            return this.questions.reduce((sum, q) => sum + q.points, 0);
        }
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better query performance
quizSchema.index({ category: 1, isActive: 1 });
quizSchema.index({ createdBy: 1 });
quizSchema.index({ createdAt: -1 });

// Virtual for average difficulty
quizSchema.virtual('averageDifficulty').get(function() {
    if (this.questions.length === 0) return 'easy';
    
    const difficultyMap = { easy: 1, medium: 2, hard: 3 };
    const average = this.questions.reduce((sum, q) => sum + difficultyMap[q.difficulty], 0) / this.questions.length;
    
    if (average <= 1.5) return 'easy';
    if (average <= 2.5) return 'medium';
    return 'hard';
});

// Pre-save middleware to update totals
quizSchema.pre('save', function(next) {
    this.totalQuestions = this.questions.length;
    this.totalPoints = this.questions.reduce((sum, q) => sum + q.points, 0);
    next();
});

module.exports = mongoose.model('Quiz', quizSchema);