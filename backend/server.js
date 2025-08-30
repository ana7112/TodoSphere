const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const rateLimit = require('express-rate-limit');

require('dotenv').config({ path: __dirname + '/.env' });

const app = express();

// Rate limiting configuration
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 login/register requests per windowMs
    message: { error: 'Too many authentication attempts. Please try again after 15 minutes.' }
});

const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { error: 'Too many requests. Please try again after 15 minutes.' }
});

// Middleware
app.use(cors()); // Add CORS support
app.use(express.json());

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' });
  }
  
  res.status(500).json({ error: 'Something went wrong!' });
});

// Routes
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/task_routes');

// Apply rate limiting to routes
app.use('/api/auth', authLimiter, authRoutes); // Stricter limit for auth routes
app.use('/api/tasks', generalLimiter, taskRoutes); // General limit for task routes

const PORT = process.env.PORT || 5000;

// Validate MongoDB URI
if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not defined in .env file");
    process.exit(1);
}

// Connect to MongoDB with enhanced options
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📝 API Documentation available at http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });
