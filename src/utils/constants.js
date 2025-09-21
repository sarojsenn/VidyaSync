// App constants
export const APP_NAME = 'VidyaSync'
export const APP_VERSION = '1.0.0'

// API endpoints
export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh'
  },
  attendance: {
    mark: '/attendance/mark',
    get: '/attendance',
    export: '/attendance/export'
  },
  faces: {
    register: '/faces/register',
    recognize: '/faces/recognize',
    unknown: '/faces/unknown',
    delete: '/faces'
  },
  users: {
    get: '/users',
    create: '/users',
    update: '/users',
    delete: '/users',
    bulkImport: '/users/bulk-import'
  }
}

// User roles
export const USER_ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin'
}

// Attendance status
export const ATTENDANCE_STATUS = {
  PRESENT: 'present',
  ABSENT: 'absent',
  LATE: 'late',
  EXCUSED: 'excused'
}

// Theme constants
export const THEME_STORAGE_KEY = 'vidyaSync_theme'
export const USER_STORAGE_KEY = 'vidyaSync_user'

// Date and time formats
export const DATE_FORMATS = {
  SHORT: 'MMM dd, yyyy',
  LONG: 'MMMM dd, yyyy',
  TIME: 'hh:mm a',
  DATETIME: 'MMM dd, yyyy hh:mm a'
}

// File upload limits
export const FILE_LIMITS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
  MAX_FILES: 10
}

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 25, 50, 100]
}

// Chart colors
export const CHART_COLORS = {
  PRIMARY: '#6C5CE7',
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  DANGER: '#EF4444',
  INFO: '#3B82F6',
  SECONDARY: '#6B7280'
}

// Government schemes (for student dashboard)
export const GOVERNMENT_SCHEMES = [
  {
    id: 'midday_meal',
    name: 'Mid Day Meal Scheme',
    description: 'Free nutritious meals for school children',
    eligibilityMinAttendance: 75,
    benefits: ['Free lunch', 'Improved nutrition', 'Increased school attendance']
  },
  {
    id: 'scholarship',
    name: 'Merit Scholarship',
    description: 'Financial assistance for meritorious students',
    eligibilityMinAttendance: 80,
    benefits: ['Monthly stipend', 'Fee waiver', 'Book allowance']
  },
  {
    id: 'uniform_allowance',
    name: 'Uniform Allowance',
    description: 'Financial assistance for school uniforms',
    eligibilityMinAttendance: 70,
    benefits: ['Uniform cost coverage', 'Shoe allowance']
  }
]

// Notification types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
}

// Local storage keys
export const STORAGE_KEYS = {
  THEME: 'vidyaSync_theme',
  USER: 'vidyaSync_user',
  SETTINGS: 'vidyaSync_settings',
  LAST_SECTION: 'vidyaSync_lastSection'
}