import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth.jsx';

const OtpVerification = ({ onVerified, verificationType = 'login' }) => {
  const { verifyLoginOtp, verifyRegisterOtp, resendOtp, loading, error, otpData } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [verificationError, setVerificationError] = useState('');
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const inputRefs = useRef([]);

  // Focus first input on component mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  // Timer for OTP resend
  useEffect(() => {
    if (timer > 0 && !canResend) {
      const interval = setInterval(() => {
        setTimer((prevTime) => prevTime - 1);
      }, 1000);

      return () => clearInterval(interval);
    } else if (timer === 0 && !canResend) {
      setCanResend(true);
    }
  }, [timer, canResend]);

  // Handle input change for OTP fields
  const handleChange = (index, e) => {
    const value = e.target.value;
    if (isNaN(value)) return;

    setVerificationError('');
    const newOtp = [...otp];
    // Only keep last character if multiple digits are pasted
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto focus to next input if current input is filled
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle key down events for navigation between inputs
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle paste events for OTP
  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (!/^\d+$/.test(pasteData)) return;

    const newOtp = [...otp];
    const pasteDataArray = pasteData.split('').slice(0, 6);
    
    for (let i = 0; i < pasteDataArray.length; i++) {
      if (i < 6) {
        newOtp[i] = pasteDataArray[i];
      }
    }
    
    setOtp(newOtp);
    
    // Focus the appropriate field after paste
    if (pasteDataArray.length < 6) {
      inputRefs.current[pasteDataArray.length].focus();
    } else {
      inputRefs.current[5].focus();
    }
  };

  // Handle OTP verification
  const handleVerify = async () => {
    // Check if OTP is complete
    if (otp.some(digit => !digit)) {
      setVerificationError('Please enter a complete 6-digit OTP');
      return;
    }

    setVerificationError('');
    const otpString = otp.join('');
    
    try {
      console.log('Verifying OTP:', otpString, 'Type:', verificationType, 'Email:', otpData?.email);
      
      let result;
      if (verificationType === 'login') {
        result = await verifyLoginOtp(otpString);
      } else {
        result = await verifyRegisterOtp(otpString);
      }
      
      console.log('OTP verification successful:', result);
      
      // Show success state first
      setVerificationSuccess(true);
      
      // Delay redirect to show success message
      setTimeout(() => {
        if (onVerified) {
          onVerified(result);
        }
      }, 1500);
      
    } catch (err) {
      console.error('OTP verification error:', err);
      setVerificationError(err.message || 'Invalid or expired OTP');
      
      // Clear the OTP fields on error for better UX
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }
    }
  };

  // Handle OTP resend
  const handleResendOtp = async () => {
    try {
      await resendOtp(verificationType);
      setTimer(60);
      setCanResend(false);
      setVerificationError('');
      setOtp(['', '', '', '', '', '']);
    } catch (err) {
      setVerificationError(err.message || 'Failed to resend OTP');
    }
  };

  if (!otpData) {
    return (
      <div className="text-center p-6 bg-red-50 dark:bg-red-900/20 rounded-xl shadow-md">
        <div className="text-red-600 dark:text-red-400 text-lg font-medium mb-2">No OTP verification in progress</div>
        <p className="text-gray-600 dark:text-gray-300 mb-4">There was a problem with the OTP verification process.</p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
        >
          Return to Login
        </button>
      </div>
    );
  }

  // Show success state
  if (verificationSuccess) {
    return (
      <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="text-center mb-6">
          <div className="mb-4 flex justify-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600 dark:text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            Verification Successful!
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            {verificationType === 'login' ? 'You are now logged in' : 'Your account has been verified'}
          </p>
          <p className="text-gray-900 dark:text-white font-medium mt-1">
            Redirecting to your dashboard...
          </p>
          <div className="mt-4">
            <div className="w-16 h-1 bg-green-500 mx-auto animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="text-center mb-6">
        <div className="mb-4 flex justify-center">
          <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-600 dark:text-purple-400" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
          {verificationType === 'login' ? 'Login Verification' : 'Verify Your Account'}
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          We've sent a 6-digit verification code to:
        </p>
        <p className="text-gray-900 dark:text-white font-medium mt-1 text-lg">
          {otpData?.email}
        </p>
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-3 rounded-lg mt-3">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            <span className="font-semibold">Please check your email</span> and enter the 6-digit code below to verify your account.
          </p>
        </div>
      </div>

      <div className="flex justify-center gap-2 mb-6">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            value={digit}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={index === 0 ? handlePaste : null}
            maxLength={1}
            className="w-12 h-12 text-center text-xl font-bold border-2 rounded-lg border-gray-300 focus:border-purple-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white shadow-sm"
            aria-label={`digit ${index + 1}`}
          />
        ))}
      </div>

      {(verificationError || error) && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-lg mb-6 text-sm text-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {verificationError || error}
        </div>
      )}

      <div className="flex flex-col space-y-4">
        <button
          onClick={handleVerify}
          disabled={loading || otp.some(digit => !digit)}
          className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center justify-center"
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Verifying...
            </>
          ) : (
            <>Verify & {verificationType === 'login' ? 'Login' : 'Continue'}</>
          )}
        </button>

        <div className="text-center border-t border-gray-200 dark:border-gray-700 pt-4 mt-2">
          {canResend ? (
            <button
              onClick={handleResendOtp}
              className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 font-medium hover:underline"
              disabled={loading}
            >
              Resend Verification Code
            </button>
          ) : (
            <p className="text-gray-600 dark:text-gray-400">
              Didn't receive it? Resend in <span className="font-medium text-purple-600 dark:text-purple-400">{timer}s</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OtpVerification;