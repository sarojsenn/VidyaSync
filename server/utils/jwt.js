const jwt = require('jsonwebtoken');

/**
 * JWT utility functions for token generation and verification
 */

// Generate JWT token for authenticated users
const generateToken = (userId, role) => {
  return jwt.sign(
    { 
      id: userId,
      role 
    }, 
    process.env.JWT_SECRET, 
    { 
      expiresIn: '30d' 
    }
  );
};

// Generate temporary JWT token for OTP verification
const generateOtpToken = (email, otp) => {
  return jwt.sign(
    { 
      email, 
      otp,
      purpose: 'otp_verification'
    }, 
    process.env.JWT_SECRET, 
    { 
      expiresIn: '15m'  // Token expires in 15 minutes
    }
  );
};

// Verify JWT token
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return { valid: true, data: decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

module.exports = {
  generateToken,
  generateOtpToken,
  verifyToken
};