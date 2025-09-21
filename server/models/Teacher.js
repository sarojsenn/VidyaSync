const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Teacher schema with teacher-specific fields
 */
const teacherSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  role: {
    type: String,
    default: 'teacher',
    immutable: true
  },
  avatar: {
    type: String,
    default: ''
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    code: String,
    expiresAt: Date
  },
  loginOtp: {
    code: String,
    expiresAt: Date
  },
  employeeId: {
    type: String,
    sparse: true,
    trim: true
  },
  department: {
    type: String,
    trim: true
  },
  subjects: [{
    type: String,
    trim: true
  }],
  classesTaught: [{
    class: String,
    section: String,
    subject: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
teacherSchema.pre('save', async function(next) {
  // Only hash the password if it's modified (or new)
  if (!this.isModified('password')) return next();
  
  try {
    // Generate salt and hash password
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
teacherSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to set OTP for verification
teacherSchema.methods.setOtp = function(otp, expiryMinutes = 15) {
  this.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000)
  };
};

// Method to set OTP for login
teacherSchema.methods.setLoginOtp = function(otp, expiryMinutes = 15) {
  this.loginOtp = {
    code: otp,
    expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000)
  };
};

// Method to check if OTP is valid and not expired
teacherSchema.methods.isValidOtp = function(enteredOtp, type = 'otp') {
  const otpObj = type === 'login' ? this.loginOtp : this.otp;
  
  if (!otpObj || !otpObj.code || !otpObj.expiresAt) {
    return false;
  }
  
  // Check if OTP is expired
  if (new Date() > new Date(otpObj.expiresAt)) {
    return false;
  }
  
  // Check if OTP matches
  return enteredOtp === otpObj.code;
};

// Clear OTP after verification
teacherSchema.methods.clearOtp = function(type = 'otp') {
  if (type === 'login') {
    this.loginOtp = { code: null, expiresAt: null };
  } else {
    this.otp = { code: null, expiresAt: null };
  }
};

// Add class to classes taught
teacherSchema.methods.addClass = function(classData) {
  this.classesTaught.push(classData);
};

// Explicitly specify 'teachers' as the collection name
const Teacher = mongoose.model('Teacher', teacherSchema, 'teachers');

module.exports = Teacher;