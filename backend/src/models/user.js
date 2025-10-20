const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define what a User looks like in our database
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  userType: {
    type: String,
    enum: ['job_seeker', 'employer'],
    required: [true, 'User type is required']
  },
  // Additional fields for job seekers
  skills: {
    type: [String], // Array of strings
    default: []
  },
  experience: {
    type: String,
    default: ''
  },
  // Additional fields for employers
  company: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },

   profile: {
    title: {
      type: String,
      maxlength: [100, 'Title cannot be more than 100 characters']
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot be more than 500 characters']
    },
    skills: [{
      type: String,
      trim: true
    }],
    experience: [{
      title: String,
      company: String,
      location: String,
      startDate: Date,
      endDate: Date,
      current: Boolean,
      description: String
    }],
    education: [{
      school: String,
      degree: String,
      field: String,
      startDate: Date,
      endDate: Date,
      current: Boolean,
      description: String
    }],
    resume: {
      type: String, // File path to uploaded resume
      default: ''
    },
    profilePicture: {
      type: String, // File path to profile picture
      default: ''
    },
    website: String,
    github: String,
    linkedin: String,
    phone: String,
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String
    }
  },
  
  // Employer specific fields
  company: {
    name: String,
    description: String,
    website: String,
    logo: String,
    size: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']
    },
    industry: String,
    founded: Number
  },
  
  notifications: {
    email: { type: Boolean, default: true },
    applicationUpdates: { type: Boolean, default: true },
    jobAlerts: { type: Boolean, default: true }
  },
  
  lastLogin: Date,
  isVerified: { type: Boolean, default: false }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});


userSchema.pre('save', async function(next) {
  // Only hash the password if it's modified (or new)
  if (!this.isModified('password')) return next();
  
  // Hash password with cost factor of 12
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ✅ Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};


// Create the User model
const User = mongoose.model('User', userSchema);

module.exports = User;  