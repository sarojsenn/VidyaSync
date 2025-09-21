import axios from 'axios';

const API_URL = 'http://localhost:5001/api';
const AUTH_API_URL = 'http://localhost:5000/api'; // Keep original API for auth

// Create axios instance with auth headers
const authAxios = axios.create();

// Add authorization header to all requests
authAxios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    } else {
      console.warn('No authentication token found in localStorage');
    }
    return config;
  },
  (error) => {
    console.error('Error in request interceptor:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
authAxios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    if (error.response?.status === 401) {
      console.error('Authentication error: Token invalid or expired');
    }
    return Promise.reject(error);
  }
);

/**
 * Service for interacting with the biometric attendance system
 */
const biometricService = {
  /**
   * Check if the biometric API is available
   * @returns {Promise<boolean>} True if API is available
   */
  isApiAvailable: async () => {
    try {
      const response = await axios.get(`${API_URL}/biometric/status`, { timeout: 2000 });
      return response.status === 200;
    } catch (error) {
      console.error('Biometric API is not available:', error.message);
      return false;
    }
  },
  
  /**
   * Try to start the Flask API server
   * @returns {Promise<boolean>} True if server started successfully
   */
  startFlaskApiServer: async () => {
    try {
      console.log('Attempting to start Flask API server...');
      
      // Show instructions to the user
      alert(
        "Biometric API server needs to be started manually.\n\n" +
        "Please follow these steps:\n" +
        "1. Open a terminal/command prompt\n" +
        "2. Navigate to VidyaSync/Bimetric directory\n" +
        "3. Run: python flask_api.py\n\n" +
        "If you're on Windows, you can also double-click the start_biometric_api.bat file.\n\n" +
        "Click OK when the server is running."
      );
      
      // Wait a moment and check if the API is now available
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      try {
        const response = await axios.get(`${API_URL}/biometric/status`, { timeout: 2000 });
        return response.status === 200;
      } catch (err) {
        console.warn('API still not available after user prompt');
        return false;
      }
    } catch (error) {
      console.error('Could not start Flask API server:', error.message);
      return false;
    }
  },
  
  /**
   * Launch the OpenCV facial recognition for attendance
   * @returns {Promise<object>} Response data
   */
  launchOpenCVAttendance: async () => {
    try {
      const response = await authAxios.post(`${API_URL}/biometric/launch-opencv`);
      return response.data;
    } catch (error) {
      console.error('Error launching OpenCV:', error);
      throw error.response?.data || { success: false, error: error.message };
    }
  },
  
  /**
   * Stop the running OpenCV attendance process
   * @returns {Promise<object>} Response data
   */
  stopOpenCVAttendance: async () => {
    try {
      const response = await authAxios.post(`${API_URL}/biometric/stop-opencv`);
      return response.data;
    } catch (error) {
      console.error('Error stopping OpenCV:', error);
      throw error.response?.data || { success: false, error: error.message };
    }
  },
  
  /**
   * Get list of detected students from the current session
   * @returns {Promise<object>} Response data with students list
   */
  getDetectedStudents: async () => {
    try {
      const response = await authAxios.get(`${API_URL}/biometric/detected-students`);
      return response.data;
    } catch (error) {
      console.error('Error getting detected students:', error);
      throw error.response?.data || { success: false, error: error.message, students: [] };
    }
  },
  
  /**
   * Launch a terminal to add a student via OpenCV script
   * @param {string} name Student name
   * @returns {Promise<object>} Response data
   */
  addStudentViaTerminal: async (name) => {
    try {
      const response = await authAxios.post(`${API_URL}/biometric/add-student-terminal`, { name });
      return response.data;
    } catch (error) {
      console.error('Error adding student via terminal:', error);
      throw error.response?.data || { success: false, error: error.message };
    }
  },
  /**
   * Start the attendance taking process with OpenCV facial recognition
   * @param {string} classId Optional class ID
   * @returns {Promise<object>} Response data
   */
  startAttendanceSession: async (classId) => {
    try {
      console.log('Starting attendance session...');
      const response = await authAxios.post(`${API_URL}/biometric/start-attendance`, { classId });
      return response.data;
    } catch (error) {
      console.error('Error starting attendance session:', error);
      throw error.response?.data || { message: error.message };
    }
  },

  /**
   * Stop the ongoing attendance session
   * @returns {Promise<object>} Response data with attendance results
   */
  stopAttendanceSession: async () => {
    try {
      console.log('Stopping attendance session...');
      const response = await authAxios.post(`${API_URL}/biometric/stop-attendance`);
      return response.data;
    } catch (error) {
      console.error('Error stopping attendance session:', error);
      throw error.response?.data || { message: error.message };
    }
  },

  /**
   * Register a new student with facial data
   * @param {object} studentData Student information
   * @returns {Promise<object>} Response data
   */
  addNewStudent: async (studentData) => {
    try {
      console.log('Adding new student:', studentData.name);
      
      // When using OpenCV, we don't need to upload images as it captures them directly
      // Just send student data
      const response = await authAxios.post(`${API_URL}/biometric/add-student`, studentData);
      return response.data;
    } catch (error) {
      console.error('Error adding student:', error);
      throw error.response?.data || { message: error.message };
    }
  },
  
  /**
   * Get all registered students
   * @returns {Promise<object>} Response data with student list
   */
  getRegisteredStudents: async () => {
    try {
      console.log('Getting registered students...');
      const response = await authAxios.get(`${API_URL}/biometric/students`);
      return response.data;
    } catch (error) {
      console.error('Error getting students:', error);
      throw error.response?.data || { message: error.message };
    }
  },
  
  /**
   * Remove a student from the system
   * @param {string} name Student name
   * @returns {Promise<object>} Response data
   */
  removeStudent: async (name) => {
    try {
      console.log('Removing student:', name);
      const response = await authAxios.delete(`${API_URL}/biometric/remove-student/${encodeURIComponent(name)}`);
      return response.data;
    } catch (error) {
      console.error('Error removing student:', error);
      throw error.response?.data || { message: error.message };
    }
  },
  
  /**
   * Get biometric system statistics
   * @returns {Promise<object>} Response data with statistics
   */
  getStats: async () => {
    try {
      console.log('Getting biometric stats...');
      const response = await authAxios.get(`${API_URL}/biometric/stats`);
      return response.data;
    } catch (error) {
      console.error('Error getting stats:', error);
      throw error.response?.data || { message: error.message };
    }
  },
  
  /**
   * View attendance data
   * @returns {Promise<object>} Response data with attendance records
   */
  viewAttendance: async () => {
    try {
      console.log('Getting attendance data...');
      const response = await authAxios.get(`${API_URL}/biometric/view-attendance`);
      return response.data;
    } catch (error) {
      console.error('Error getting attendance:', error);
      throw error.response?.data || { message: error.message };
    }
  },
  
  /**
   * Get attendance data for a specific student
   * @param {string} studentId Student ID or name
   * @returns {Promise<object>} Response with attendance data
   */
  getStudentAttendance: async (studentId) => {
    try {
      console.log('Getting attendance data for student:', studentId);
      
      // Try to get student attendance from the API
      try {
        const response = await authAxios.get(`${API_URL}/biometric/student-attendance/${encodeURIComponent(studentId)}`);
        return response.data;
      } catch (apiError) {
        console.warn('Could not get attendance from API, trying to fetch Excel file directly:', apiError);
        
        // If API fails, try to get the Excel file directly
        // In a real production app, you would need to implement proper server-side handling
        // This is a fallback solution that reads from the local Excel file via the API
        const excelResponse = await authAxios.get(`${API_URL}/biometric/read-excel`, {
          params: { studentId }
        });
        
        if (excelResponse.data && excelResponse.data.success) {
          return excelResponse.data;
        }
        
        throw new Error('Could not read attendance data from Excel');
      }
    } catch (error) {
      console.error('Error getting student attendance:', error);
      throw error.response?.data || { 
        success: false, 
        message: error.message || 'Failed to fetch attendance data',
        data: []
      };
    }
  },
  
  /**
   * Export attendance data to file
   * @param {Object} options Export options
   * @param {string} options.format Export format (xlsx, csv)
   * @param {string} options.startDate Optional start date for filtering (YYYY-MM-DD)
   * @param {string} options.endDate Optional end date for filtering (YYYY-MM-DD)
   * @param {boolean} options.includeAnalytics Whether to include analytics sheets (default: true)
   * @returns {Promise<object>} Response data
   */
  exportAttendance: async (options = {}) => {
    try {
      const { 
        format = 'xlsx', 
        startDate = null, 
        endDate = null, 
        includeAnalytics = true 
      } = options;
      
      console.log(`Exporting attendance data as ${format}...`);
      if (startDate) console.log(`Start date: ${startDate}`);
      if (endDate) console.log(`End date: ${endDate}`);
      
      // Use axios directly for file download with responseType blob
      const response = await authAxios.post(`${API_URL}/biometric/export-data`, 
        { 
          format,
          startDate,
          endDate,
          includeAnalytics
        }, 
        { responseType: 'blob' }
      );
      
      // Generate a filename with date range if provided
      let filename = `attendance`;
      if (startDate && endDate) {
        filename += `_${startDate}_to_${endDate}`;
      } else if (startDate) {
        filename += `_from_${startDate}`;
      } else if (endDate) {
        filename += `_until_${endDate}`;
      }
      filename += `_${new Date().toISOString().split('T')[0]}.${format}`;
      
      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        link.remove();
      }, 100);
      
      return { 
        success: true, 
        message: 'Attendance data exported successfully',
        filename
      };
    } catch (error) {
      console.error('Error exporting attendance:', error);
      throw error.response?.data || { message: error.message };
    }
  },
  
  /**
   * Check the sample collection progress for a student
   * @param {string} name Student name
   * @returns {Promise<object>} Response with progress info
   */
  getSampleProgress: async (name) => {
    try {
      console.log('Getting sample progress for:', name);
      const encodedName = encodeURIComponent(name);
      const response = await authAxios.get(`${API_URL}/biometric/sample-progress/${encodedName}`);
      return response.data;
    } catch (error) {
      console.error('Error checking sample progress:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.message,
        progress: 0 
      };
    }
  }
};

export default biometricService;