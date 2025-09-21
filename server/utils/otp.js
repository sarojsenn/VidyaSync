/**
 * OTP utility functions for generating and validating OTPs
 */

// Generate a random numeric OTP of specified length
const generateOTP = (length = 6) => {
  // Generate a random number with the specified length
  const digits = '0123456789';
  let OTP = '';
  
  for (let i = 0; i < length; i++) {
    OTP += digits[Math.floor(Math.random() * 10)];
  }
  
  return OTP;
};

// Calculate OTP expiry time (default: 15 minutes from now)
const getOtpExpiry = (minutes = 15) => {
  return new Date(Date.now() + minutes * 60 * 1000);
};

// Check if OTP is expired
const isOtpExpired = (expiryTime) => {
  return new Date() > new Date(expiryTime);
};

// Compare OTP with the stored OTP
const verifyOTP = (inputOtp, storedOtp) => {
  return inputOtp === storedOtp;
};

module.exports = {
  generateOTP,
  getOtpExpiry,
  isOtpExpired,
  verifyOTP
};