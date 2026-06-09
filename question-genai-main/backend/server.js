const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json());

// hello ruban

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected dheenan'))
  .catch(err => console.error(err));

// User Model
const User = require('./models/User');

// Root Route
app.get('/', (req, res) => {
  res.send('Server is running');
});

// Middleware for authentication
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ msg: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Invalid token' });
  }
};

// Routes

// Register
app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    user = new User({
      email,
      password: await bcrypt.hash(password, 10)
    });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, testCompleted: user.testCompleted });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Register
app.post('/api/register', async (req, res) => {
    const { email, password } = req.body;
    try {
      let user = await User.findOne({ email });
      if (user) return res.status(400).json({ msg: 'User already exists' });
  
      user = new User({
        email,
        password: await bcrypt.hash(password, 10)
      });
      await user.save();
  
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
      res.json({ token });
    } catch (err) {
      res.status(500).json({ msg: 'Server error' });
    }
  });


// Save Psychometric Test
app.post('/api/psychometric', authMiddleware, async (req, res) => {
  const { answers } = req.body;
  try {
    const user = await User.findById(req.user.id);
    
    // Process answers to determine likes and dislikes
    const likes = [];
    const dislikes = [];
    
    // Map questions to topics for likes/dislikes
    const topics = [
      "ice cream", "horror films", "puzzles", "reading",
      "outdoor activities", "learning", "teamwork",
      "sweet foods", "traveling", "animals"
    ];

    // Process answers to gather likes and dislikes
    answers.forEach((answer, index) => {
      if (answer === 1) {
        likes.push(topics[index]);
      } else {
        dislikes.push(topics[index]);
      }
    });

    user.psychometricResults = answers;
    user.likes = likes.join(', ');
    user.dislikes = dislikes.join(', ');
    user.testCompleted = true;
    
    await user.save();
    res.json({ msg: 'Psychometric results saved' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Generate Questions
app.post('/api/generate-questions', authMiddleware, async (req, res) => {
  const { subject, difficulty } = req.body; // Include difficulty
  try {
    console.log('Request received:', { subject, difficulty });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const likes = user.likes || '';
    const dislikes = user.dislikes || '';

    const archetypes = [
      "The Innocent", "The Orphan", "The Hero", "The Caregiver",
      "The Explorer", "The Rebel", "The Lover", "The Creator",
      "The Jester", "The Sage", "The Magician", "The Ruler"
    ];

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Prompt for long and short answer questions
    const prompt = `
      Generate 10 long answer questions and 10 short answer questions for the subject "${subject}" at "${difficulty}" difficulty.
      - Each long answer question must be scenario-based, based on a unique archetype from this list: ${archetypes.join(', ')}.
      - Each long answer question is 10 marks, and must cover all five cognitive levels: analyze, design, develop, implement, evaluate.
      - For each long answer question, clearly specify which part of the question corresponds to which cognitive level and how many marks are allocated for each (e.g., analyze - 2 marks, design - 2 marks, develop - 2 marks, implement - 2 marks, evaluate - 2 marks).
      - Each long answer question should include a breakdown of marks for each cognitive level.
      - Each short answer question: 2 marks, only "develop" (1 mark) and "evaluate" (1 mark) levels (5 questions each).
      - Each short answer question should specify its cognitive level and mark.
      ${likes || dislikes ? `- Try to match the student's likes (${likes}) and avoid dislikes (${dislikes}) in the scenarios if possible.` : ''}
      - Ensure every time this prompt is used, the questions and scenario patterns are different.
      - Return the questions as JSON in the following format:
      {
        "long": [
          {
            "question": "...",
            "totalMark": 10,
            "breakdown": [
              {"level": "analyze", "mark": 2, "text": "..."},
              {"level": "design", "mark": 2, "text": "..."},
              {"level": "develop", "mark": 2, "text": "..."},
              {"level": "implement", "mark": 2, "text": "..."},
              {"level": "evaluate", "mark": 2, "text": "..."}
            ]
          },
          ...
        ],
        "short": [
          {"question": "...", "mark": 2, "level": "develop"},
          {"question": "...", "mark": 2, "level": "evaluate"},
          ...
        ]
      }
          `;

    console.log('Prompt: ruban', prompt);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Try to parse JSON from the response
    let questions = { long: [], short: [] };
    try {
      // Find the first '{' and last '}' to extract JSON
      const jsonStart = responseText.indexOf('{');
      const jsonEnd = responseText.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const jsonString = responseText.substring(jsonStart, jsonEnd + 1);
        questions = JSON.parse(jsonString);
      } else {
        throw new Error('No JSON found in LLM response');
      }
    } catch (e) {
      console.error('Failed to parse JSON from LLM response:', e.message);
      return res.status(500).json({ msg: 'Error parsing questions from LLM', error: e.message });
    }

    if (!questions.long?.length || !questions.short?.length) {
      return res.status(500).json({ msg: 'No valid questions generated from response' });
    }

    res.json({ questions });
  } catch (err) {
    console.error('Error in /api/generate-questions:', err.message);
    res.status(500).json({ msg: 'Error generating questions', error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));