import { useState, useEffect, createContext, useContext } from 'react'
import { authService } from '../services/api'

// Create Auth Context
const AuthContext = createContext()

// Auth Hook
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Auth Provider Hook (internal)
const useAuthProvider = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [otpData, setOtpData] = useState(null)

  useEffect(() => {
    // Check for existing session from token
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    
    // Check for pending OTP verification
    const pendingOtpData = sessionStorage.getItem('pendingOtpVerification')
    
    if (pendingOtpData) {
      try {
        setOtpData(JSON.parse(pendingOtpData))
      } catch (err) {
        console.error('Error parsing pending OTP data:', err)
        sessionStorage.removeItem('pendingOtpVerification')
      }
    }
    
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
        // Optional: Verify token validity with backend
        verifySession()
      } catch (err) {
        console.error('Error parsing saved user:', err)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    }
    setLoading(false)
  }, [])

  // Verify if the current session token is still valid
  const verifySession = async () => {
    try {
      const { data } = await authService.getProfile()
      if (data) {
        setUser(data)
        localStorage.setItem('user', JSON.stringify(data))
      }
    } catch (err) {
      console.error('Session verification failed:', err)
      logout()
    }
  }

  // Request login OTP
  const requestLoginOtp = async (email, role) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await authService.requestLoginOtp(email, role)
      setOtpData({ 
        email, 
        role, 
        otpToken: response.data.otpToken 
      })
      return response
    } catch (err) {
      setError(err.message || 'Failed to request OTP')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Verify OTP and complete login
  const verifyLoginOtp = async (otp) => {
    if (!otpData) {
      throw new Error('No pending OTP verification')
    }
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await authService.verifyOtp(otpData.email, otp, 'login', otpData.role)
      
      if (response.success) {
        const { token, user: userData } = response.data
        
        // Store token and user data
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(userData))
        
        // Clear any pending OTP verification
        sessionStorage.removeItem('pendingOtpVerification')
        
        setUser(userData)
        setOtpData(null)
        return userData
      }
    } catch (err) {
      setError(err.message || 'OTP verification failed')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Register new user
  const register = async (userData, userRole) => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('Registering user:', { ...userData, role: userRole });
      const registerData = {
        ...userData,
        role: userRole
      }
      
      const response = await authService.register(registerData)
      console.log('Registration response:', response);
      
      if (response.success) {
        // Store OTP data in session storage to persist through page refreshes
        const otpDataToStore = {
          email: userData.email,
          role: userRole,
          otpToken: response.data.otpToken
        };
        
        // Set in state
        setOtpData(otpDataToStore);
        
        // Also store in session storage to persist through refreshes
        sessionStorage.setItem('pendingOtpVerification', JSON.stringify(otpDataToStore));
        
        console.log('Registration successful, OTP data stored:', otpDataToStore);
        return response;
      }
    } catch (err) {
      setError(err.message || 'Registration failed')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Verify registration OTP
  const verifyRegisterOtp = async (otp) => {
    if (!otpData) {
      throw new Error('No pending OTP verification')
    }
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await authService.verifyOtp(otpData.email, otp, 'register', otpData.role)
      
      if (response.success) {
        const { token, user: userData } = response.data
        
        // Store token and user data
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(userData))
        
        // Clear any pending OTP verification
        sessionStorage.removeItem('pendingOtpVerification')
        
        setUser(userData)
        setOtpData(null)
        return userData
      }
    } catch (err) {
      setError(err.message || 'OTP verification failed')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Resend OTP
  const resendOtp = async (type = 'register') => {
    if (!otpData) {
      throw new Error('No pending OTP verification')
    }
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await authService.resendOtp(otpData.email, type)
      
      if (response.success) {
        setOtpData({
          ...otpData,
          otpToken: response.data.otpToken
        })
        return response
      }
    } catch (err) {
      setError(err.message || 'Failed to resend OTP')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Legacy login method - now uses OTP flow
  const login = async (credentials, userRole) => {
    return await requestLoginOtp(credentials.email, userRole)
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    setOtpData(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    sessionStorage.removeItem('pendingOtpVerification')
  }

  return {
    user,
    loading,
    error,
    otpData,
    login,
    register,
    logout,
    requestLoginOtp,
    verifyLoginOtp,
    verifyRegisterOtp,
    resendOtp,
    isAuthenticated: !!user
  }
}

// Auth Provider Component
export const AuthProvider = ({ children }) => {
  const auth = useAuthProvider()
  
  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  )
}