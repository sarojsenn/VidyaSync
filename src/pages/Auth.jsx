import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import AuthForm from '../components/auth/AuthForm'
import OtpVerification from '../components/auth/OtpVerification'
import RoleSwitch from '../components/auth/RoleSwitch'
import SocialLogin from '../components/auth/SocialLogin'
import ThemeToggle from '../components/common/ThemeToggle'

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true)
  const [userRole, setUserRole] = useState('student')
  const [isVisible, setIsVisible] = useState(false)
  const { user, otpData } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is logged in
    if (user) {
      // Redirect based on user role
      navigate(user.role === 'teacher' ? '/teacher' : '/student')
    }
    
    // Check if we're redirected back here even though we have pending OTP verification
    // This prevents the login/signup toggle from showing when we should be showing OTP verification
    if (otpData) {
      console.log("OTP verification pending, keeping on auth page")
    }
  }, [user, otpData, navigate])

  useEffect(() => {
    // Trigger animations after component mounts
    setTimeout(() => setIsVisible(true), 100)
  }, [])

  // Check if we have OTP data to show the verification screen
  const showOtpVerification = !!otpData;
  
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-black">
      <div className={`max-w-md w-full space-y-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-10 rounded-2xl shadow-lg transition-all duration-500 ${isVisible ? 'slide-up opacity-100' : 'opacity-0 translate-y-8'}`}>
        <div className="flex justify-between items-start">
          <div className={`${isVisible ? 'slide-in-left' : 'opacity-0'}`}>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
              {showOtpVerification 
                ? 'Verify Your Account' 
                : (isLogin ? 'Sign in to VidyaSync' : 'Create your account')}
            </h2>
            {!showOtpVerification && (
              <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="font-medium text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-colors duration-300"
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            )}
          </div>
          <div className={`${isVisible ? 'slide-in-right' : 'opacity-0'}`}>
            <ThemeToggle />
          </div>
        </div>

        {showOtpVerification ? (
          <div className={`${isVisible ? 'slide-up stagger-1' : 'opacity-0'}`}>
            <div className="mb-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Please check your email ({otpData.email}) for a 6-digit verification code.
              </p>
            </div>
            <OtpVerification 
              verificationType={isLogin ? 'login' : 'register'}
            />
          </div>
        ) : (
          <>
            <div className={`${isVisible ? 'slide-up stagger-1' : 'opacity-0'}`}>
              <RoleSwitch userRole={userRole} setUserRole={setUserRole} />
            </div>

            <div className={`${isVisible ? 'slide-up stagger-2' : 'opacity-0'}`}>
              <AuthForm isLogin={isLogin} userRole={userRole} />
            </div>

            <div className={`mt-6 ${isVisible ? 'slide-up stagger-3' : 'opacity-0'}`}>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300 dark:border-gray-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                    Or continue with
                  </span>
                </div>
              </div>

              <SocialLogin />
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Auth