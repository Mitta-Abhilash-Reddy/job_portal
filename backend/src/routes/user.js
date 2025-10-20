const express = require('express');
const User = require('../models/User');
const Job = require('../models/Jobs');
const Application = require('../models/applications');
const { auth } = require('../middleware/auth');

const router = express.Router();

// ✅ GET USER PROFILE
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// ✅ UPDATE USER PROFILE
router.put('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

// ✅ GET USER DASHBOARD STATS
router.get('/dashboard', auth, async (req, res) => {
  try {
    let stats = {};

    if (req.user.userType === 'employer') {
      // Employer dashboard
      const jobCount = await Job.countDocuments({ employer: req.user.id });
      const applicationCount = await Application.countDocuments({
        job: { $in: await Job.find({ employer: req.user.id }).distinct('_id') }
      });
      
      stats = { jobCount, applicationCount };
    } else {
      // Job Seeker dashboard
      const applicationCount = await Application.countDocuments({ 
        applicant: req.user.id 
      });
      const recentApplications = await Application.find({ applicant: req.user.id })
        .populate('job', 'title company')
        .sort({ appliedAt: -1 })
        .limit(5);
      
      stats = { applicationCount, recentApplications };
    }

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard',
      error: error.message
    });
  }
});

module.exports = router;