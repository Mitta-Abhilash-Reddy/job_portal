const express = require('express');
const Application = require('../models/applications');
const Job = require('../models/Jobs');
const { auth, isJobSeeker, isEmployer } = require('../middleware/auth');

const router = express.Router();

// ✅ APPLY FOR JOB (Job Seekers only)
router.post('/', auth, isJobSeeker, async (req, res) => {
  try {
    const { jobId, coverLetter, resume } = req.body;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user.id
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Create application
    const application = await Application.create({
      job: jobId,
      applicant: req.user.id,
      coverLetter,
      resume: resume || `resume_${req.user.id}.pdf` // Temporary
    });

    // Populate application data
    await application.populate('job', 'title company');
    await application.populate('applicant', 'name email');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error submitting application',
      error: error.message
    });
  }
});

// ✅ GET MY APPLICATIONS (Job Seekers - view their applications)
router.get('/my-applications', auth, isJobSeeker, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user.id })
      .populate('job', 'title company location salary employmentType')
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message
    });
  }
});

// ✅ GET APPLICATIONS FOR MY JOBS (Employers - view applications for their jobs)
router.get('/employer/applications', auth, isEmployer, async (req, res) => {
  try {
    // Find jobs posted by this employer
    const jobs = await Job.find({ employer: req.user.id });
    const jobIds = jobs.map(job => job._id);

    // Find applications for these jobs
    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('job', 'title company')
      .populate('applicant', 'name email skills experience')
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message
    });
  }
});

// ✅ UPDATE APPLICATION STATUS (Employers only)
router.put('/:id/status', auth, isEmployer, async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id)
      .populate('job');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if employer owns the job
    if (application.job.employer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this application'
      });
    }

    application.status = status;
    await application.save();

    res.json({
      success: true,
      message: `Application ${status} successfully`,
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating application',
      error: error.message
    });
  }
});

module.exports = router;