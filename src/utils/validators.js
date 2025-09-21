// Form validation utilities
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password) => {
  return password.length >= 6
}

export const validateName = (name) => {
  return name.trim().length >= 2
}

export const validatePasswordMatch = (password, confirmPassword) => {
  return password === confirmPassword
}

// General validation function
export const validateField = (field, value, confirmValue = null) => {
  switch (field) {
    case 'email':
      return validateEmail(value) ? '' : 'Please enter a valid email address'
    case 'password':
      return validatePassword(value) ? '' : 'Password must be at least 6 characters'
    case 'name':
      return validateName(value) ? '' : 'Name must be at least 2 characters'
    case 'confirmPassword':
      return validatePasswordMatch(confirmValue, value) ? '' : 'Passwords do not match'
    default:
      return ''
  }
}

// Form data validation
export const validateFormData = (data, isLogin = true) => {
  const errors = {}
  
  if (!data.email) {
    errors.email = 'Email is required'
  } else if (!validateEmail(data.email)) {
    errors.email = 'Please enter a valid email address'
  }
  
  if (!data.password) {
    errors.password = 'Password is required'
  } else if (!validatePassword(data.password)) {
    errors.password = 'Password must be at least 6 characters'
  }
  
  if (!isLogin) {
    if (!data.name) {
      errors.name = 'Name is required'
    } else if (!validateName(data.name)) {
      errors.name = 'Name must be at least 2 characters'
    }
    
    if (!data.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password'
    } else if (!validatePasswordMatch(data.password, data.confirmPassword)) {
      errors.confirmPassword = 'Passwords do not match'
    }
  }
  
  return errors
}