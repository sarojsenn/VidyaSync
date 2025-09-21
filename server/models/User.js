const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User schema with OTP and verification fields
 */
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
    enum: ['student', 'teacher'],
    default: 'student'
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
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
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
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to set OTP for verification
userSchema.methods.setOtp = function(otp, expiryMinutes = 15) {
  this.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000)
  };
};

// Method to set OTP for login
userSchema.methods.setLoginOtp = function(otp, expiryMinutes = 15) {
  this.loginOtp = {
    code: otp,
    expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000)
  };
};

// Method to check if OTP is valid and not expired
userSchema.methods.isValidOtp = function(enteredOtp, type = 'otp') {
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
userSchema.methods.clearOtp = function(type = 'otp') {
  if (type === 'login') {
    this.loginOtp = { code: null, expiresAt: null };
  } else {
    this.otp = { code: null, expiresAt: null };
  }
};

const User = mongoose.model('User', userSchema);

module.exports = User;