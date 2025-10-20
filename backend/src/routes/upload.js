const express = require('express');
const { uploadResume, uploadProfilePic } = require('../config/multer');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// ✅ UPLOAD RESUME (Job Seekers only)
router.post('/resume', auth, uploadResume.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume file'
      });
    }

    // Update user's resume field
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 
        'profile.resume': req.file.path,
        'profile.resumeOriginalName': req.file.originalname
      },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      data: {
        resumePath: req.file.path,
        resumeUrl: `/api/uploads/resumes/${path.basename(req.file.path)}`,
        user: user
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error uploading resume',
      error: error.message
    });
  }
});

// ✅ UPLOAD PROFILE PICTURE
router.post('/profile-picture', auth, uploadProfilePic.single('profilePicture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a profile picture'
      });
    }

    // Update user's profile picture
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 'profile.profilePicture': req.file.path },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: {
        profilePicturePath: req.file.path,
        profilePictureUrl: `/api/uploads/profile-pics/${path.basename(req.file.path)}`,
        user: user
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error uploading profile picture',
      error: error.message
    });
  }
});

// ✅ SERVE UPLOADED FILES (Public access to resumes/profile pics)
router.use('/resumes', express.static('uploads/resumes'));
router.use('/profile-pics', express.static('uploads/profile-pics'));

module.exports = router;