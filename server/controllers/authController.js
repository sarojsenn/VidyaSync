const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const UserInteraction = require('../models/UserInteraction');
const { generateOTP, getOtpExpiry, isOtpExpired } = require('../utils/otp');
const { generateToken, generateOtpToken } = require('../utils/jwt');
const { sendOtpEmail } = require('../utils/email');

/**
 * Register new user controller
 * @route POST /api/auth/register
 * @access Public
 */
const register = async (req, res) => {
  try {
    console.log('Registration request body:', req.body);
    const { name, email, password, role = 'student', ...additionalData } = req.body;

    // Check if all required fields are provided
    if (!name || !email || !password) {
      console.log('Missing required fields:', { name, email, password: password ? 'provided' : 'missing' });
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide all required fields' 
      });
    }

    // Check if user already exists in either Student or Teacher collection
    const studentExists = await Student.findOne({ email });
    const teacherExists = await Teacher.findOne({ email });
    
    if (studentExists || teacherExists) {
      console.log('Email already registered:', email);
      return res.status(400).json({ 
        success: false, 
        message: 'Email is already registered' 
      });
    }

    // Generate OTP for verification
    const otp = generateOTP(6);
    
    // Create user based on role
    let user;
    
    if (role === 'teacher') {
      user = new Teacher({
        name,
        email,
        password,
        ...additionalData
      });
      user.setOtp(otp, 15);
    } else {
      user = new Student({
        name,
        email,
        password,
        ...additionalData
      });
      user.setOtp(otp, 15);
    }

    // Save user to database
    await user.save();

    // Send OTP via email - always use real email
    const emailResult = await sendOtpEmail(email, otp);

    // Generate OTP verification token
    const otpToken = generateOtpToken(email, otp);

    // Log user interaction
    await UserInteraction.logInteraction({
      userId: user._id,
      userModel: role === 'teacher' ? 'Teacher' : 'Student',
      actionType: 'register',
      actionDetails: 'User registration initiated',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'pending'
    });

    // Return success response
    res.status(201).json({
      success: true,
      message: 'Registration successful! Please verify your email.',
      data: {
        userId: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        otpToken,
        emailSent: emailResult.success,
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
};

/**
 * Verify OTP controller
 * @route POST /api/auth/verify-otp
 * @access Public
 */
const verifyOtp = async (req, res) => {
  try {
    const { email, otp, type = 'register', role } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide email and OTP' 
      });
    }

    // Find user by email in appropriate collection
    let user = null;
    let userModel = '';
    
    if (role === 'teacher') {
      user = await Teacher.findOne({ email });
      userModel = 'Teacher';
    } else if (role === 'student') {
      user = await Student.findOne({ email });
      userModel = 'Student';
    } else {
      // If role is not specified, check both collections
      user = await Student.findOne({ email });
      if (user) {
        userModel = 'Student';
      } else {
        user = await Teacher.findOne({ email });
        if (user) {
          userModel = 'Teacher';
        }
      }
    }
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Check if OTP is valid
    const otpType = type === 'login' ? 'login' : 'otp';
    const isValid = user.isValidOtp(otp, otpType);

    if (!isValid) {
      // Log failed verification attempt
      await UserInteraction.logInteraction({
        userId: user._id,
        userModel,
        actionType: type === 'register' ? 'verify' : 'login',
        actionDetails: `Failed ${type} OTP verification attempt`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'failed'
      });
      
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid or expired OTP' 
      });
    }

    // Clear OTP after verification
    user.clearOtp(otpType);
    
    // If it's registration OTP, mark user as verified
    if (type === 'register') {
      user.isVerified = true;
    }
    
    await user.save();

    // Generate JWT token for authenticated user
    const token = generateToken(user._id, user.role);
    
    // Log successful verification
    await UserInteraction.logInteraction({
      userId: user._id,
      userModel,
      actionType: type === 'register' ? 'verify' : 'login',
      actionDetails: `Successful ${type} verification`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success'
    });

    // Return success response
    res.status(200).json({
      success: true,
      message: type === 'register' ? 'Account verified successfully' : 'Login successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          avatar: user.avatar,
        }
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
};

/**
 * Request login OTP controller
 * @route POST /api/auth/request-login-otp
 * @access Public
 */
const requestLoginOtp = async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide email' 
      });
    }

    // Find user by email in appropriate collection
    let user = null;
    let userModel = '';
    
    if (role === 'teacher') {
      user = await Teacher.findOne({ email });
      userModel = 'Teacher';
    } else if (role === 'student') {
      user = await Student.findOne({ email });
      userModel = 'Student';
    } else {
      // If role is not specified, check both collections
      user = await Student.findOne({ email });
      if (user) {
        userModel = 'Student';
      } else {
        user = await Teacher.findOne({ email });
        if (user) {
          userModel = 'Teacher';
        }
      }
    }
    
    // If user doesn't exist, return error
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found. Please register first.' 
      });
    }

    // If specific role is provided but doesn't match user's role
    if (role && user.role !== role) {
      return res.status(400).json({ 
        success: false, 
        message: `This email is registered as a ${user.role}, not a ${role}` 
      });
    }

    // Generate OTP for login
    const otp = generateOTP(6);
    user.setLoginOtp(otp, 15); // 15 minutes
    await user.save();

    // Send OTP via email - always use real email
    const emailResult = await sendOtpEmail(email, otp);

    // Generate OTP verification token
    const otpToken = generateOtpToken(email, otp);
    
    // Log login OTP request
    await UserInteraction.logInteraction({
      userId: user._id,
      userModel,
      actionType: 'login',
      actionDetails: 'Login OTP requested',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'pending'
    });

    // Return success response
    res.status(200).json({
      success: true,
      message: 'OTP sent to your email',
      data: {
        email: user.email,
        role: user.role,
        otpToken,
        emailSent: emailResult.success,
      }
    });
  } catch (error) {
    console.error('Request Login OTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
};

/**
 * Resend OTP controller
 * @route POST /api/auth/resend-otp
 * @access Public
 */
const resendOtp = async (req, res) => {
  try {
    const { email, type = 'register', role } = req.body;

    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide email' 
      });
    }

    // Find user by email in appropriate collection
    let user = null;
    let userModel = '';
    
    if (role === 'teacher') {
      user = await Teacher.findOne({ email });
      userModel = 'Teacher';
    } else if (role === 'student') {
      user = await Student.findOne({ email });
      userModel = 'Student';
    } else {
      // If role is not specified, check both collections
      user = await Student.findOne({ email });
      if (user) {
        userModel = 'Student';
      } else {
        user = await Teacher.findOne({ email });
        if (user) {
          userModel = 'Teacher';
        }
      }
    }
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Generate new OTP
    const otp = generateOTP(6);
    
    // Set OTP based on type
    if (type === 'login') {
      user.setLoginOtp(otp, 15);
    } else {
      user.setOtp(otp, 15);
    }
    
    await user.save();

    // Send OTP via email - always use real email
    const emailResult = await sendOtpEmail(email, otp);

    // Generate OTP verification token
    const otpToken = generateOtpToken(email, otp);
    
    // Log OTP resend
    await UserInteraction.logInteraction({
      userId: user._id,
      userModel,
      actionType: type === 'login' ? 'login' : 'verify',
      actionDetails: `${type.charAt(0).toUpperCase() + type.slice(1)} OTP resent`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'pending'
    });

    // Return success response
    res.status(200).json({
      success: true,
      message: 'OTP resent to your email',
      data: {
        email: user.email,
        role: user.role,
        otpToken,
        emailSent: emailResult.success,
      }
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
};

/**
 * Get current user profile
 * @route GET /api/auth/profile
 * @access Private
 */
const getUserProfile = async (req, res) => {
  try {
    const { id, role } = req.user;
    let user;
    let userModel;
    
    if (role === 'teacher') {
      user = await Teacher.findById(id).select('-password -otp -loginOtp');
      userModel = 'Teacher';
    } else {
      user = await Student.findById(id).select('-password -otp -loginOtp');
      userModel = 'Student';
    }
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    // Log profile access
    await UserInteraction.logInteraction({
      userId: user._id,
      userModel,
      actionType: 'other',
      actionDetails: 'User profile accessed',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
};

module.exports = {
  register,
  verifyOtp,
  requestLoginOtp,
  resendOtp,
  getUserProfile
};