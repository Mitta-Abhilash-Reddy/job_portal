const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a job title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a job description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  company: {
    type: String,
    required: [true, 'Please add a company name'],
    trim: true,
    maxlength: [100, 'Company name cannot be more than 100 characters']
  },
  location: {
    type: String,
    required: [true, 'Please add a job location'],
    trim: true
  },
  salary: {
    type: Number,
    required: [true, 'Please add a salary range'],
    min: [0, 'Salary cannot be negative']
  },
  employmentType: {
    type: String,
    required: true,
    enum: {
      values: ['full-time', 'part-time', 'contract', 'internship', 'remote'],
      message: 'Employment type must be full-time, part-time, contract, internship, or remote'
    }
  },
  requirements: [{
    type: String,
    trim: true
  }],
  skillsRequired: [{
    type: String,
    trim: true
  }],
  category: {
    type: String,
    required: [true, 'Please add a job category'],
    trim: true
  },
  applicationDeadline: {
    type: Date,
    required: [true, 'Please add an application deadline']
  },
  employer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create index for better search performance
jobSchema.index({ title: 'text', description: 'text' });
jobSchema.index({ location: 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ employmentType: 1 });

module.exports = mongoose.model('Job', jobSchema);