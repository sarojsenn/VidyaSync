const nodemailer = require('nodemailer');

/**
 * Email utility functions for sending OTPs
 */

// Create email transporter
const createTransporter = () => {
  // Gmail configuration for OAuth2 or App Password
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Send OTP via email
const sendOtpEmail = async (email, otp) => {
  try {
    console.log(`Attempting to send OTP to ${email} with value ${otp}`);
    
    // Check if all required env variables are set
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('Email configuration missing:', { 
        EMAIL_USER: process.env.EMAIL_USER ? 'set' : 'missing',
        EMAIL_PASS: process.env.EMAIL_PASS ? 'set' : 'missing'
      });
      
      // In development, log the OTP to console for testing
      if (process.env.NODE_ENV === 'development') {
        console.log(`DEVELOPMENT MODE: OTP for ${email} is ${otp}`);
        return { success: true, message: 'OTP logged to console (development mode)' };
      }
      
      return { success: false, message: 'Email configuration missing' };
    }
    
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'VidyaSync: Your OTP for Authentication',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #6d28d9; text-align: center;">VidyaSync Authentication</h2>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 5px;">
            <p>Hello,</p>
            <p>Your One-Time Password (OTP) for VidyaSync authentication is:</p>
            <h3 style="text-align: center; font-size: 24px; letter-spacing: 8px; background-color: #e5e7eb; padding: 10px; border-radius: 5px;">${otp}</h3>
            <p>This OTP is valid for 15 minutes. Please do not share this OTP with anyone.</p>
            <p><strong>To verify your account:</strong> Please return to the VidyaSync application and enter this code in the OTP verification screen that appears after registration or login.</p>
            <p>If you did not request this OTP, please ignore this email.</p>
          </div>
          <p style="text-align: center; margin-top: 20px; font-size: 12px; color: #6b7280;">
            This is an automated message. Please do not reply to this email.
          </p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return { success: true, message: 'OTP sent successfully', messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// For development/testing without actually sending emails
const mockSendOtpEmail = (email, otp) => {
  console.log(`[MOCK EMAIL] To: ${email} | OTP: ${otp}`);
  return { success: true, mock: true };
};

module.exports = {
  sendOtpEmail,
  mockSendOtpEmail
};