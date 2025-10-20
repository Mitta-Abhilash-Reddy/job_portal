const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const path = require('path');
require('dotenv').config();

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads
app.use('/api/uploads', express.static(path.join(__dirname, '../uploads')));

// ✅ IMPORT ROUTES
const authRoutes = require('./routes/auth');
const jobsRoutes = require('./routes/jobs');
const applicationsRoutes = require('./routes/applications');
const userRoutes = require('./routes/user');
const uploadRoutes = require('./routes/upload');
const utilsRoutes = require('./routes/utils');

// ✅ USE ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/user', userRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/utils', utilsRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Job Portal API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      jobs: '/api/jobs', 
      applications: '/api/applications',
      user: '/api/user',
      upload: '/api/upload',
      utils: '/api/utils'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Job Portal API',
    timestamp: new Date().toISOString()
  });
});

// ✅ PROPER 404 HANDLER - Place at the end, after all routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    availableEndpoints: [
      'GET    /',
      'GET    /health',
      'POST   /api/auth/register',
      'POST   /api/auth/login',
      'GET    /api/jobs',
      'POST   /api/jobs (auth required)',
      'GET    /api/applications/my-applications (auth required)',
      'POST   /api/applications (auth required)',
      'GET    /api/user/profile (auth required)'
    ]
  });
});

// ✅ ERROR HANDLER - Place at the very end
app.use((error, req, res, next) => {
  console.error('Error:', error.message);
  
  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format'
    });
  }
  
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: messages
    });
  }

  res.status(500).json({
    success: false,
    message: 'Server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API URL: http://localhost:${PORT}`);
  console.log(`📚 Available endpoints:`);
  console.log(`   🔐 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`   💼 Jobs: http://localhost:${PORT}/api/jobs`);
  console.log(`   📄 Applications: http://localhost:${PORT}/api/applications`);
  console.log(`   👤 User: http://localhost:${PORT}/api/user`);
  console.log(`   📁 Upload: http://localhost:${PORT}/api/upload`);
  console.log(`   🔧 Utils: http://localhost:${PORT}/api/utils`);
});