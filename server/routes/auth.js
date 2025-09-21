const express = require('express');
const { 
  register, 
  verifyOtp, 
  requestLoginOtp, 
  resendOtp,
  getUserProfile
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/verify-otp', verifyOtp);
router.post('/request-login-otp', requestLoginOtp);
router.post('/resend-otp', resendOtp);

// Protected routes
router.get('/profile', protect, getUserProfile);

module.exports = router;