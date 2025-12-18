// controllers/geminiController.js
const { GoogleGenAI } = require('@google/genai');
const OpenAI = require('openai');
const { CohereClient } = require('cohere-ai');
const Quiz = require('../models/Quiz');
const Result = require('../models/Result');

// Determine which AI provider to use
const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini'; // 'gemini' | 'deepseek' | 'cohere'

// Initialize Gemini AI with the new SDK
let geminiAI = null;
try {
    if (AI_PROVIDER === 'gemini' && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'YOUR_NEW_KEY_HERE') {
        geminiAI = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
        console.log('✅ Gemini AI initialized successfully');
    }
} catch (error) {
    console.error('❌ Failed to initialize Gemini AI:', error.message);
}

// Initialize DeepSeek AI (OpenAI-compatible)
let deepseekAI = null;
try {
    if (AI_PROVIDER === 'deepseek' && process.env.DEEPSEEK_API_KEY) {
        deepseekAI = new OpenAI({
            apiKey: process.env.DEEPSEEK_API_KEY,
            baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com'
        });
        console.log('✅ DeepSeek AI initialized successfully');
    }
} catch (error) {
    console.error('❌ Failed to initialize DeepSeek AI:', error.message);
}

// Initialize Cohere AI
let cohereAI = null;
try {
    if (AI_PROVIDER === 'cohere' && process.env.COHERE_API_KEY) {
        cohereAI = new CohereClient({
            token: process.env.COHERE_API_KEY
        });
        console.log('✅ Cohere AI initialized successfully');
    }
} catch (error) {
    console.error('❌ Failed to initialize Cohere AI:', error.message);
}

const GEMINI_MODEL = 'gemini-1.5-flash';
const DEEPSEEK_MODEL = 'deepseek-chat';
const COHERE_MODEL = process.env.COHERE_MODEL || 'command-a-03-2025';

// Generate quiz questions using AI (Gemini or DeepSeek)
exports.generateQuestions = async (req, res) => {
    try {
        const { topic, difficulty = 'medium', numQuestions = 5, questionType = 'multiple-choice' } = req.body;

        console.log('Generating questions with', AI_PROVIDER, ':', { topic, difficulty, numQuestions });

        if (!topic) {
            return res.status(400).json({
                success: false,
                message: 'Topic is required'
            });
        }

        // Check if API key is configured based on provider
        if (AI_PROVIDER === 'gemini') {
            if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_NEW_KEY_HERE') {
                return res.status(503).json({
                    success: false,
                    message: '❌ No Gemini API key configured. Add GEMINI_API_KEY to backend/.env',
                    error: 'NO_API_KEY'
                });
            }
            if (!geminiAI) {
                return res.status(503).json({
                    success: false,
                    message: '❌ Gemini AI client not initialized',
                    error: 'AI_NOT_INITIALIZED'
                });
            }
        } else if (AI_PROVIDER === 'deepseek') {
            if (!process.env.DEEPSEEK_API_KEY) {
                return res.status(503).json({
                    success: false,
                    message: '❌ No DeepSeek API key configured. Add DEEPSEEK_API_KEY to backend/.env',
                    error: 'NO_API_KEY'
                });
            }
            if (!deepseekAI) {
                return res.status(503).json({
                    success: false,
                    message: '❌ DeepSeek AI client not initialized',
                    error: 'AI_NOT_INITIALIZED'
                });
            }
        } else if (AI_PROVIDER === 'cohere') {
            if (!process.env.COHERE_API_KEY) {
                return res.status(503).json({
                    success: false,
                    message: '❌ No Cohere API key configured. Add COHERE_API_KEY to backend/.env',
                    error: 'NO_API_KEY'
                });
            }
            if (!cohereAI) {
                return res.status(503).json({
                    success: false,
                    message: '❌ Cohere AI client not initialized',
                    error: 'AI_NOT_INITIALIZED'
                });
            }
        }

        const prompt = `Generate ${numQuestions} ${difficulty} level ${questionType} questions about ${topic}. 
        
        Please format the response as a JSON array with the following structure:
        [
            {
                "questionText": "Question text here",
                "questionType": "${questionType}",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correctAnswer": "Correct option text",
                "explanation": "Brief explanation of why this is correct",
                "difficulty": "${difficulty}",
                "points": 10,
                "tags": ["${topic}"]
            }
        ]

        Requirements:
        - Questions should be clear and unambiguous
        - For multiple-choice questions, provide 4 options
        - Make sure the correct answer matches exactly one of the options
        - Include brief explanations
        - Vary the question difficulty within the specified level
        - Focus on practical and educational content
        - Ensure questions are appropriate for a quiz format
        - Return ONLY the JSON array, no other text`;

        console.log(`Calling ${AI_PROVIDER} API...`);
        
        let generatedText;
        try {
            if (AI_PROVIDER === 'deepseek') {
                // Use DeepSeek API (OpenAI-compatible)
                const response = await deepseekAI.chat.completions.create({
                    model: DEEPSEEK_MODEL,
                    messages: [
                        { role: 'system', content: 'You are a helpful assistant that generates quiz questions in JSON format.' },
                        { role: 'user', content: prompt }
                    ],
                    temperature: 0.9,
                    max_tokens: 8192
                });
                
                generatedText = response.choices[0].message.content;
                console.log('✅ DeepSeek API response received');

            } else if (AI_PROVIDER === 'cohere') {
                // Use Cohere chat endpoint
                const coResp = await cohereAI.chat({
                    message: prompt,
                    model: COHERE_MODEL
                });
                generatedText = coResp.text;
                console.log('✅ Cohere API response received');

            } else {
                // Use Gemini API
                const response = await geminiAI.models.generateContent({
                    model: GEMINI_MODEL,
                    contents: prompt,
                    config: {
                        temperature: 0.9,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 8192,
                    }
                });
                
                generatedText = response.text;
                console.log('✅ Gemini API response received');
            }
        } catch (apiError) {
            console.error('AI provider call failed:', apiError.message);
            
            // Check for specific error types
            if (apiError.message.includes('404') || apiError.message.includes('not found')) {
                return res.status(503).json({
                    success: false,
                    message: '❌ Your API key is INVALID or EXPIRED. AI Quiz Generation cannot work.',
                    error: 'INVALID_API_KEY',
                    solution: {
                        step1: 'Visit https://aistudio.google.com/app/apikey',
                        step2: 'Click "Create API Key" to generate a NEW key',
                        step3: 'Copy the new key',
                        step4: 'Open backend/.env and replace GEMINI_API_KEY with your new key',
                        step5: 'Restart the backend server',
                        alternative: 'Use Manual Quiz Creation (no API key needed)'
                    }
                });
            }
            
            if (apiError.message.includes('429') || apiError.message.includes('quota')) {
                return res.status(429).json({
                    success: false,
                    message: 'Rate limit exceeded. Please try again in a moment.',
                    error: 'RATE_LIMIT_EXCEEDED'
                });
            }
            
            throw apiError; // Re-throw other errors
        }

        // Clean up the response to extract JSON
        generatedText = generatedText.replace(/```json\n?|\n?```/g, '').trim();
        
        let questions;
        try {
            questions = JSON.parse(generatedText);
        } catch (parseError) {
            console.error('JSON parse error, trying regex match...');
            // If direct parsing fails, try to extract JSON from the text
            const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                questions = JSON.parse(jsonMatch[0]);
            } else {
                console.error('Failed to parse:', generatedText.substring(0, 200));
                throw new Error('Failed to parse generated questions');
            }
        }

        // Validate and sanitize questions
        const validatedQuestions = questions.map(q => ({
            questionText: q.questionText || '',
            questionType: q.questionType || questionType,
            options: Array.isArray(q.options) ? q.options : [],
            correctAnswer: q.correctAnswer || '',
            explanation: q.explanation || '',
            difficulty: (q.difficulty || difficulty).toLowerCase(),
            points: q.points || 10,
            tags: Array.isArray(q.tags) ? q.tags : [topic],
            generatedByAI: true
        }));

        console.log(`Generated ${validatedQuestions.length} questions successfully`);

        res.status(200).json({
            success: true,
            message: 'Questions generated successfully',
            data: validatedQuestions
        });

    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating questions with AI',
            error: error.message
        });
    }
};

// Generate personalized feedback using AI (Gemini or DeepSeek)
exports.generateFeedback = async (req, res) => {
    try {
        const { resultId } = req.body;

        const result = await Result.findById(resultId)
            .populate('quiz', 'title category questions')
            .populate('user', 'firstName lastName');

        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Result not found'
            });
        }

        // Check if user owns this result
        if (result.user._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this result'
            });
        }

        const prompt = `Generate personalized feedback for a quiz attempt with the following details:

        Quiz: ${result.quiz.title}
        Category: ${result.quiz.category}
        Score: ${result.score}/${result.maxPossiblePoints} (${result.percentage.toFixed(1)}%)
        Correct Answers: ${result.correctAnswers}/${result.totalQuestions}
        Time Spent: ${Math.floor(result.totalTimeSpent / 60)} minutes
        Grade: ${result.grade}
        Passed: ${result.passed ? 'Yes' : 'No'}

        Please provide feedback in JSON format with the following structure:
        {
            "analysis": "Brief assessment of performance (2-3 sentences)",
            "strengths": ["strength 1", "strength 2", "strength 3"],
            "improvements": ["area 1", "area 2", "area 3"],
            "recommendations": "Specific study recommendations and next steps (2-3 sentences)"
        }

        Return ONLY the JSON object, no other text.`;

        let feedback;
        let parsedFeedback = null;
        
        if (AI_PROVIDER === 'deepseek') {
            const response = await deepseekAI.chat.completions.create({
                model: DEEPSEEK_MODEL,
                messages: [
                    { role: 'system', content: 'You are a helpful educational assistant providing constructive feedback.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 1000
            });
            feedback = response.choices[0].message.content;
        } else if (AI_PROVIDER === 'cohere') {
            const coResp = await cohereAI.chat({
                message: prompt,
                model: COHERE_MODEL
            });
            feedback = coResp.text;
        } else {
            const aiResponse = await geminiAI.models.generateContent({
                model: GEMINI_MODEL,
                contents: prompt
            });
            feedback = aiResponse.text;
        }

        // Try to parse JSON feedback
        try {
            // Remove markdown code blocks if present
            let cleanedFeedback = feedback.trim();
            if (cleanedFeedback.startsWith('```json')) {
                cleanedFeedback = cleanedFeedback.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            } else if (cleanedFeedback.startsWith('```')) {
                cleanedFeedback = cleanedFeedback.replace(/```\n?/g, '');
            }
            parsedFeedback = JSON.parse(cleanedFeedback);
        } catch (parseError) {
            console.error('Failed to parse AI feedback as JSON:', parseError);
            // Fallback to structured format with raw text
            parsedFeedback = {
                analysis: feedback,
                strengths: ['Great effort on completing the quiz!'],
                improvements: ['Keep practicing to improve your score'],
                recommendations: 'Review the topics covered and try more quizzes in this category.'
            };
        }

        // Update result with AI-generated feedback
        result.aiGeneratedFeedback = feedback;
        await result.save();

        res.status(200).json({
            success: true,
            message: 'Feedback generated successfully',
            data: parsedFeedback
        });

    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating feedback',
            error: error.message
        });
    }
};

// Create complete AI-generated quiz
exports.createAIQuiz = async (req, res) => {
    try {
        const { title, description, category, topic, difficulty = 'medium', numQuestions = 10, timeLimit = 30 } = req.body;

        console.log(`Creating AI Quiz with ${AI_PROVIDER}:`, { title, category, topic, difficulty, numQuestions });

        if (!title || !category || !topic) {
            return res.status(400).json({
                success: false,
                message: 'Title, category, and topic are required'
            });
        }

        // Check if API key is configured based on provider
        if (AI_PROVIDER === 'deepseek') {
            if (!process.env.DEEPSEEK_API_KEY) {
                return res.status(503).json({
                    success: false,
                    message: 'AI Quiz Generation is not available. DeepSeek API key is not configured.'
                });
            }
            if (!deepseekAI) {
                return res.status(503).json({
                    success: false,
                    message: 'DeepSeek AI client is not initialized. Please check your API key.'
                });
            }
        } else if (AI_PROVIDER === 'cohere') {
            if (!process.env.COHERE_API_KEY) {
                return res.status(503).json({
                    success: false,
                    message: 'AI Quiz Generation is not available. Cohere API key is not configured.'
                });
            }
            if (!cohereAI) {
                return res.status(503).json({
                    success: false,
                    message: 'Cohere AI client is not initialized. Please check your API key.'
                });
            }
        } else {
            if (!process.env.GEMINI_API_KEY) {
                return res.status(503).json({
                    success: false,
                    message: 'AI Quiz Generation is not available. Gemini API key is not configured.'
                });
            }
            if (!geminiAI) {
                return res.status(503).json({
                    success: false,
                    message: 'Gemini AI client is not initialized. Please check your API key.'
                });
            }
        }

        // Generate questions using AI
        const questionsPrompt = `Generate ${numQuestions} ${difficulty} level multiple-choice questions about ${topic} for a quiz titled "${title}".
        
        Please format the response as a JSON array with the following structure:
        [
            {
                "questionText": "Question text here",
                "questionType": "multiple-choice",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correctAnswer": "Correct option text",
                "explanation": "Brief explanation of why this is correct",
                "difficulty": "${difficulty}",
                "points": 10,
                "tags": ["${topic}"]
            }
        ]

        Make sure questions are educational, diverse, and appropriate for the difficulty level. Return ONLY the JSON array.`;

        console.log(`Calling ${AI_PROVIDER} API...`);
        
        let generatedText;
        try {
            if (AI_PROVIDER === 'deepseek') {
                const response = await deepseekAI.chat.completions.create({
                    model: DEEPSEEK_MODEL,
                    messages: [
                        { role: 'system', content: 'You are a helpful assistant that generates quiz questions in JSON format.' },
                        { role: 'user', content: questionsPrompt }
                    ],
                    temperature: 0.9,
                    max_tokens: 8192
                });
                generatedText = response.choices[0].message.content;
            } else if (AI_PROVIDER === 'cohere') {
                const coResp = await cohereAI.chat({
                    message: questionsPrompt,
                    model: COHERE_MODEL
                });
                generatedText = coResp.text;
            } else {
                const response = await geminiAI.models.generateContent({
                    model: GEMINI_MODEL,
                    contents: questionsPrompt,
                    config: {
                        temperature: 0.9,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 8192,
                    }
                });
                generatedText = response.text;
            }
            console.log(`✅ ${AI_PROVIDER} API response received`);
        } catch (apiError) {
            console.error('AI API call failed:', apiError.message);
            
            if (apiError.message.includes('404') || apiError.message.includes('not found')) {
                return res.status(503).json({
                    success: false,
                    message: '❌ Your API key is INVALID or EXPIRED. AI Quiz Generation cannot work.',
                    error: 'INVALID_API_KEY',
                    solution: {
                        step1: 'Visit https://aistudio.google.com/app/apikey',
                        step2: 'Click "Create API Key" to generate a NEW key',
                        step3: 'Copy the new key',
                        step4: 'Open backend/.env and replace GEMINI_API_KEY',
                        step5: 'Restart the backend server',
                        alternative: 'Use Manual Quiz Creation instead'
                    }
                });
            }
            
            if (apiError.message.includes('429') || apiError.message.includes('quota')) {
                return res.status(429).json({
                    success: false,
                    message: 'Rate limit exceeded. Please try again in a moment.',
                    error: 'RATE_LIMIT_EXCEEDED'
                });
            }
            
            throw apiError;
        }

        // Parse the generated questions
        generatedText = generatedText.replace(/```json\n?|\n?```/g, '').trim();
        let questions;
        
        try {
            questions = JSON.parse(generatedText);
        } catch (parseError) {
            console.error('JSON parse error, trying regex match...');
            const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                questions = JSON.parse(jsonMatch[0]);
            } else {
                console.error('Failed to parse:', generatedText.substring(0, 200));
                throw new Error('Failed to parse generated questions');
            }
        }

        // Validate and sanitize questions
        const validatedQuestions = questions.map(q => ({
            questionText: q.questionText || '',
            questionType: 'multiple-choice',
            options: Array.isArray(q.options) ? q.options : [],
            correctAnswer: q.correctAnswer || '',
            explanation: q.explanation || '',
            difficulty: (q.difficulty || difficulty).toLowerCase(),
            points: q.points || 10,
            tags: Array.isArray(q.tags) ? q.tags : [topic],
            generatedByAI: true
        }));

        console.log(`Creating quiz with ${validatedQuestions.length} questions`);
        console.log('User ID:', req.user?._id);
        console.log('Sample question:', validatedQuestions[0]);

        // Create the quiz
        const quiz = await Quiz.create({
            title,
            description: description || `AI-generated quiz about ${topic}`,
            category,
            questions: validatedQuestions,
            timeLimit,
            createdBy: req.user._id,
            passingScore: 60
        });

        console.log('Quiz created successfully:', quiz._id);

        res.status(201).json({
            success: true,
            message: 'AI-powered quiz created successfully',
            data: quiz
        });

    } catch (error) {
        console.error('Error creating AI quiz:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        if (error.errors) {
            console.error('Validation errors:', error.errors);
        }
        
        res.status(500).json({
            success: false,
            message: 'Error creating AI-powered quiz',
            error: error.message,
            details: error.errors ? Object.keys(error.errors).map(key => ({
                field: key,
                message: error.errors[key].message
            })) : []
        });
    }
};

// Get AI suggestions for quiz improvement
exports.getQuizSuggestions = async (req, res) => {
    try {
        const { quizId } = req.params;

        const quiz = await Quiz.findById(quizId);
        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Check if user owns the quiz or is admin
        if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to get suggestions for this quiz'
            });
        }

        // Get quiz statistics
        const results = await Result.find({ quiz: quizId });
        const avgScore = results.length > 0 ? 
            results.reduce((sum, r) => sum + r.percentage, 0) / results.length : 0;

        const prompt = `Analyze this quiz and provide improvement suggestions:

        Quiz Title: ${quiz.title}
        Category: ${quiz.category}
        Number of Questions: ${quiz.questions.length}
        Time Limit: ${quiz.timeLimit} minutes
        Average Score: ${avgScore.toFixed(1)}%
        Total Attempts: ${results.length}

        Question Difficulties:
        ${quiz.questions.map((q, i) => `${i+1}. ${q.difficulty} - "${q.questionText}"`).join('\n')}

        Based on this information, provide:
        1. Overall quiz assessment
        2. Suggestions for improving question quality
        3. Recommendations for difficulty balance
        4. Ideas for better engagement
        5. Performance optimization tips

        Keep suggestions practical and actionable.`;

        let suggestions;
        if (AI_PROVIDER === 'deepseek') {
            const response = await deepseekAI.chat.completions.create({
                model: DEEPSEEK_MODEL,
                messages: [
                    { role: 'system', content: 'You are an educational expert providing quiz improvement suggestions.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 2000
            });
            suggestions = response.choices[0].message.content;
        } else if (AI_PROVIDER === 'cohere') {
            const coResp = await cohereAI.chat({
                message: prompt,
                model: COHERE_MODEL
            });
            suggestions = coResp.text;
        } else {
            const aiResponse = await geminiAI.models.generateContent({
                model: GEMINI_MODEL,
                contents: prompt
            });
            suggestions = aiResponse.text;
        }

        res.status(200).json({
            success: true,
            message: 'Quiz suggestions generated successfully',
            data: {
                suggestions,
                statistics: {
                    totalAttempts: results.length,
                    averageScore: Math.round(avgScore * 100) / 100,
                    averageDifficulty: quiz.averageDifficulty
                }
            }
        });

    } catch (error) {
        console.error('Error generating suggestions:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating quiz suggestions',
            error: error.message
        });
    }
};