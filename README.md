# MERN Quiz Application with Gemini AI Integration

A comprehensive quiz application built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring Google Gemini AI integration for intelligent quiz generation and enhanced user experience.

![Quiz App Banner](https://via.placeholder.com/1200x400/667eea/ffffff?text=QuizMaster+AI+-+MERN+Quiz+Application)

## 🌟 Features

### 🎯 Core Functionality
- **User Authentication**: Secure JWT-based login and registration system
- **Quiz Management**: Create, edit, delete quizzes with various question types
- **Real-time Scoring**: Instant feedback and score calculation
- **Result Tracking**: Comprehensive result history and analytics
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile

### 🤖 AI-Powered Features
- **Question Generation**: Auto-generate quiz questions using Gemini AI
- **Personalized Feedback**: AI-generated performance insights and suggestions
- **Smart Content**: Context-aware question creation based on difficulty and topic
- **Quiz Optimization**: AI recommendations for improving quiz quality

### 📊 Advanced Features
- **Admin Panel**: User management and platform analytics
- **Leaderboards**: Competitive scoring and rankings
- **Progress Tracking**: Detailed learning analytics and achievements
- **Multiple Question Types**: Multiple choice, true/false, fill-in-the-blank

### 🎨 Professional UI/UX
- **Modern Design**: Clean, intuitive interface with smooth animations
- **Dark Mode Support**: Automatic theme detection and switching
- **Accessibility**: WCAG compliant design for all users
- **Performance Optimized**: Fast loading with code splitting and lazy loading

## 🏗️ Project Structure

```
quiz-app-mern-gemini/
├── backend/                    # Node.js/Express server
│   ├── controllers/           # Business logic controllers
│   │   ├── quizController.js  # Quiz CRUD operations
│   │   ├── geminiController.js# AI integration logic
│   │   └── userController.js  # User authentication
│   ├── models/               # MongoDB schemas
│   │   ├── Quiz.js           # Quiz data model
│   │   ├── Result.js         # Result tracking model
│   │   └── User.js           # User authentication model
│   ├── routes/               # API routes
│   │   ├── quiz.js           # Quiz endpoints
│   │   ├── gemini.js         # AI endpoints
│   │   └── user.js           # User endpoints
│   ├── middleware/           # Authentication & validation
│   │   └── auth.js           # JWT middleware
│   ├── config/               # Configuration files
│   │   └── database.js       # MongoDB connection
│   ├── .env                  # Environment variables
│   ├── server.js             # Express server setup
│   └── package.json          # Dependencies and scripts
└── frontend/                  # React application
    ├── public/               # Static files
    │   ├── index.html        # HTML template
    │   └── favicon.ico       # App icon
    └── src/                  # React components and logic
        ├── components/       # Reusable UI components
        │   ├── Navbar.js     # Navigation component
        │   ├── QuizCard.js   # Quiz preview card
        │   ├── Question.js   # Question display
        │   └── ...           # Other components
        ├── pages/           # Page components
        │   ├── Home.js      # Landing page
        │   ├── Quiz.js      # Quiz taking interface
        │   ├── Results.js   # Results display
        │   └── ...          # Other pages
        ├── services/        # API services
        │   └── api.js       # HTTP client configuration
        ├── utils/           # Utility functions
        │   └── auth.js      # Authentication helpers
        ├── contexts/        # React contexts
        │   └── AuthContext.js# Authentication state
        ├── styles/          # CSS stylesheets
        │   ├── App.css      # Global styles
        │   ├── Quiz.css     # Quiz-specific styles
        │   └── Components.css# Component styles
        ├── App.js           # Main React component
        ├── index.js         # React entry point
        └── package.json     # Dependencies and scripts
```

## 🛠️ Technology Stack

### Backend
- **Node.js** - Server runtime environment
- **Express.js** - Web framework for Node.js
- **MongoDB** - NoSQL database for data storage
- **Mongoose** - MongoDB object modeling for Node.js
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing library
- **Google Gemini AI** - AI integration for intelligent features
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library for building user interfaces
- **React Router** - Navigation and routing
- **Axios** - HTTP client for API requests
- **React Toastify** - Toast notifications
- **Framer Motion** - Animation library
- **Chart.js** - Data visualization
- **Lucide React** - Icon library

### Development Tools
- **Nodemon** - Development server with auto-restart
- **Jest** - Testing framework
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn** package manager
- **MongoDB Atlas** account (or local MongoDB)
- **Google Gemini AI API** key

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/quiz-app-mern-gemini.git
cd quiz-app-mern-gemini
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Configure your `.env` file:
```env
# MongoDB Database Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quiz_app?retryWrites=true&w=majority

# Gemini AI Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

```bash
# Start the development server
npm run dev
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Create environment file
touch .env
```

Configure your frontend `.env` file:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

```bash
# Start the development server
npm start
```

### 4. Database Setup

#### MongoDB Atlas (Recommended)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string from "Connect" → "Connect your application"
4. Replace in backend `.env` file

#### Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/quiz_app`

### 5. Gemini AI Setup

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with Google account
3. Create new API key
4. Add to backend `.env` file

## 🔧 Available Scripts

### Backend Scripts
```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
npm test           # Run tests
npm run test:watch # Run tests in watch mode
```

### Frontend Scripts
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run eject      # Eject from Create React App
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/user/register` - User registration
- `POST /api/user/login` - User login
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `PUT /api/user/change-password` - Change password

### Quiz Endpoints
- `GET /api/quiz` - Get all quizzes
- `GET /api/quiz/:id` - Get single quiz
- `POST /api/quiz` - Create new quiz
- `PUT /api/quiz/:id` - Update quiz
- `DELETE /api/quiz/:id` - Delete quiz
- `POST /api/quiz/submit` - Submit quiz answers
- `GET /api/quiz/user/results` - Get user results
- `GET /api/quiz/:id/leaderboard` - Get quiz leaderboard

### Gemini AI Endpoints
- `POST /api/gemini/generate-questions` - Generate questions with AI
- `POST /api/gemini/generate-feedback` - Generate personalized feedback
- `POST /api/gemini/create-quiz` - Create complete AI-powered quiz
- `GET /api/gemini/suggestions/:id` - Get quiz improvement suggestions

## 🗄️ Database Schema

### User Collection
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  firstName: String,
  lastName: String,
  role: String (user/admin),
  avatar: String,
  isActive: Boolean,
  preferences: {
    favoriteCategories: [String],
    difficulty: String,
    notifications: Object
  },
  statistics: {
    totalQuizzesTaken: Number,
    averageScore: Number,
    bestScore: Number,
    totalTimeSpent: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Quiz Collection
```javascript
{
  title: String,
  description: String,
  category: String,
  questions: [{
    questionText: String,
    questionType: String,
    options: [String],
    correctAnswer: Mixed,
    explanation: String,
    difficulty: String,
    points: Number,
    tags: [String],
    generatedByAI: Boolean
  }],
  timeLimit: Number,
  passingScore: Number,
  maxAttempts: Number,
  isPublic: Boolean,
  isActive: Boolean,
  createdBy: ObjectId,
  totalQuestions: Number,
  totalPoints: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Result Collection
```javascript
{
  user: ObjectId,
  quiz: ObjectId,
  answers: [{
    questionId: ObjectId,
    selectedAnswer: Mixed,
    isCorrect: Boolean,
    points: Number,
    timeSpent: Number
  }],
  score: Number,
  percentage: Number,
  totalQuestions: Number,
  correctAnswers: Number,
  timeStarted: Date,
  timeCompleted: Date,
  totalTimeSpent: Number,
  passed: Boolean,
  attemptNumber: Number,
  feedback: String,
  aiGeneratedFeedback: String,
  createdAt: Date
}
```

## 🚀 Deployment

### Frontend Deployment (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Configure environment variables
4. Deploy automatically

### Backend Deployment (Railway/Render)
1. Push backend code to GitHub
2. Connect to Railway or Render
3. Configure environment variables
4. Deploy with automatic builds

### Database (MongoDB Atlas)
- Already cloud-hosted
- Configure connection string in environment variables

### Environment Variables for Production
Ensure all environment variables are properly configured in your deployment platform.

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for specific origins
- **Rate Limiting**: Prevents abuse and DDoS attacks
- **Helmet Security**: Additional security headers
- **Environment Variables**: Sensitive data protection

## 🎯 Performance Optimizations

- **Database Indexing**: Optimized queries with proper indexes
- **API Response Caching**: Reduced server load
- **Code Splitting**: Lazy loading for better performance
- **Image Optimization**: Compressed and optimized assets
- **Minification**: Production builds are minified
- **Gzip Compression**: Reduced bundle sizes

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

### Test Coverage
- Unit tests for controllers and models
- Integration tests for API endpoints
- Frontend component testing
- End-to-end testing scenarios

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow ESLint configuration
- Write tests for new features
- Update documentation as needed
- Follow conventional commit messages

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Google Gemini AI** for intelligent quiz generation
- **MongoDB Atlas** for cloud database hosting
- **Vercel** for seamless frontend deployment
- **Railway/Render** for backend hosting solutions
- **React Community** for excellent documentation and support

## 📞 Support

For support, email support@quizmaster-ai.com or join our [Discord community](https://discord.gg/quizmaster-ai).

## 🔗 Links

- [Live Demo](https://quiz-app-mern-gemini.vercel.app)
- [API Documentation](https://quiz-api-docs.com)
- [GitHub Repository](https://github.com/yourusername/quiz-app-mern-gemini)
- [Issue Tracker](https://github.com/yourusername/quiz-app-mern-gemini/issues)

---

**Built with ❤️ using MERN Stack and Google Gemini AI**