const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Base schema with common user fields
 */
const baseUserSchema = {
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
  createdAt: {
    type: Date,
    default: Date.now
  }
};

/**
 * Student schema with student-specific fields
 */
const studentSchema = new mongoose.Schema({
  ...baseUserSchema,
  role: {
    type: String,
    default: 'student',
    immutable: true
  },
  enrollmentNumber: {
    type: String,
    sparse: true,
    trim: true
  },
  class: {
    type: String,
    trim: true
  },
  section: {
    type: String,
    trim: true
  },
  attendanceRecords: [{
    date: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late'],
      default: 'present'
    },
    verificationMethod: {
      type: String,
      enum: ['facial', 'manual', 'geolocation'],
      default: 'manual'
    }
  }]
}, {
  timestamps: true
});

// Hash password before saving
studentSchema.pre('save', async function(next) {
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
studentSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to set OTP for verification
studentSchema.methods.setOtp = function(otp, expiryMinutes = 15) {
  this.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000)
  };
};

// Method to set OTP for login
studentSchema.methods.setLoginOtp = function(otp, expiryMinutes = 15) {
  this.loginOtp = {
    code: otp,
    expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000)
  };
};

// Method to check if OTP is valid and not expired
studentSchema.methods.isValidOtp = function(enteredOtp, type = 'otp') {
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
studentSchema.methods.clearOtp = function(type = 'otp') {
  if (type === 'login') {
    this.loginOtp = { code: null, expiresAt: null };
  } else {
    this.otp = { code: null, expiresAt: null };
  }
};

// Add attendance record
studentSchema.methods.addAttendanceRecord = function(status, verificationMethod) {
  this.attendanceRecords.push({
    date: new Date(),
    status,
    verificationMethod
  });
};

// Explicitly specify 'students' as the collection name
const Student = mongoose.model('Student', studentSchema, 'students');

module.exports = Student;