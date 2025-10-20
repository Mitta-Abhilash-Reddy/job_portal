const express = require('express');
const Job = require('../models/Jobs');

const router = express.Router();

// ✅ GET JOB CATEGORIES (For filters)
router.get('/categories', async (req, res) => {
  try {
    const categories = await Job.distinct('category', { isActive: true });
    res.json({
      success: true,
      data: categories.sort()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
});

// ✅ GET JOB LOCATIONS (For filters)
router.get('/locations', async (req, res) => {
  try {
    const locations = await Job.distinct('location', { isActive: true });
    res.json({
      success: true,
      data: locations.sort()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching locations',
      error: error.message
    });
  }
});

// ✅ GET STATISTICS (Public stats)
router.get('/stats', async (req, res) => {
  try {
    const totalJobs = await Job.countDocuments({ isActive: true });
    const totalCompanies = await Job.distinct('company').then(companies => companies.length);
    
    // Get jobs by category
    const jobsByCategory = await Job.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalJobs,
        totalCompanies,
        jobsByCategory
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
});

// ✅ HEALTH CHECK (Enhanced)
router.get('/health', async (req, res) => {
  try {
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    const uptime = process.uptime();
    
    res.json({
      status: 'OK',
      service: 'Job Portal API',
      database: dbStatus,
      uptime: `${Math.floor(uptime / 60)}m ${Math.floor(uptime % 60)}s`,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV
    });
  } catch (error) {
    res.status(503).json({
      status: 'ERROR',
      service: 'Job Portal API',
      error: error.message
    });
  }
});

module.exports = router;