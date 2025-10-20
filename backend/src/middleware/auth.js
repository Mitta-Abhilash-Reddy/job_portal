const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token, access denied'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from token
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token is not valid'
      });
    }

    // Add user to request
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token is not valid'
    });
  }
};

// Middleware to check if user is employer
const isEmployer = (req, res, next) => {
  if (req.user && req.user.userType === 'employer') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access denied. Employer privileges required.'
    });
  }
};

// Middleware to check if user is job seeker
const isJobSeeker = (req, res, next) => {
  if (req.user && req.user.userType === 'job_seeker') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access denied. Job seeker privileges required.'
    });
  }
};

module.exports = { auth, isEmployer, isJobSeeker };