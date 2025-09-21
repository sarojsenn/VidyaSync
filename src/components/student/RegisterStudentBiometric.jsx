import { useState, useEffect } from 'react';
import biometricService from '../../services/biometricService';

const RegisterStudentBiometric = ({ onClose, onStudentRegistered }) => {
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [inProgress, setInProgress] = useState(false);
  const [sampleProgress, setSampleProgress] = useState(0);
  const [checkingProgress, setCheckingProgress] = useState(false);
  const [progressTimer, setProgressTimer] = useState(null);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  
  const totalSamplesNeeded = 25;

  // Cleanup the timer when the component unmounts
  useEffect(() => {
    return () => {
      if (progressTimer) {
        clearInterval(progressTimer);
      }
    };
  }, [progressTimer]);

  // Start polling for sample progress
  const startProgressChecking = (name) => {
    // Stop any existing timers
    if (progressTimer) {
      clearInterval(progressTimer);
    }

    setInProgress(true);
    setCheckingProgress(true);
    
    // Start a new timer to check progress every 2 seconds
    const timerId = setInterval(async () => {
      try {
        // Call the API to check sample progress
        const result = await biometricService.getSampleProgress(name);
        
        if (result.success) {
          const currentProgress = result.progress || 0;
          setSampleProgress(currentProgress);
          
          // If we've reached 25 samples, stop polling and show success
          if (currentProgress >= totalSamplesNeeded) {
            clearInterval(timerId);
            setRegistrationComplete(true);
            setInProgress(false);
            setSuccess(true);
            setCheckingProgress(false);
            
            // Notify parent component
            if (onStudentRegistered) {
              onStudentRegistered();
            }
          }
        } else {
          console.warn('Failed to get sample progress:', result.message);
        }
      } catch (err) {
        console.error('Error checking sample progress:', err);
      }
    }, 2000); // Check every 2 seconds
    
    setProgressTimer(timerId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!studentName.trim()) {
      setError('Student name is required');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setSampleProgress(0);
      setInProgress(false);
      setRegistrationComplete(false);
      
      const response = await biometricService.addStudentViaTerminal(studentName);
      
      if (response.success) {
        setLoading(false);
        
        // Start checking for progress
        startProgressChecking(studentName);
      } else {
        throw new Error(response.message || 'Failed to register student');
      }
    } catch (error) {
      console.error('Error registering student:', error);
      setError(error.message || 'Failed to register student biometric data');
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Register Student Biometric</h2>
      
      {success && (
        <div className="mb-4 p-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded">
          <div className="flex">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Student biometric registration complete! All {totalSamplesNeeded} samples collected successfully.</span>
          </div>
        </div>
      )}
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 rounded">
          <div className="flex">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}
      
      {inProgress && (
        <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <svg className="animate-pulse w-5 h-5 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              <span className="font-medium text-blue-700 dark:text-blue-300">
                Registration in progress
              </span>
            </div>
            <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">
              {sampleProgress} of {totalSamplesNeeded} samples
            </span>
          </div>
          
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-2">
            <div 
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
              style={{ width: `${(sampleProgress / totalSamplesNeeded) * 100}%` }}
            ></div>
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {checkingProgress ? (
              <>
                <span className="font-medium">Instructions:</span> Look directly at the camera and slowly move your head in different directions as prompted. The system is capturing facial data samples ({sampleProgress}/{totalSamplesNeeded}).
              </>
            ) : (
              <>Initializing camera and face detection system...</>
            )}
          </p>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="studentName" className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
            Student Name
          </label>
          <input
            type="text"
            id="studentName"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Enter student's full name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            disabled={loading}
            required
          />
        </div>
        
        <div className="mb-4">
          <label htmlFor="studentId" className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
            Student ID (Optional)
          </label>
          <input
            type="text"
            id="studentId"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Enter student ID"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            disabled={loading}
          />
        </div>
        
        <div className="flex justify-end mt-6">
          <button
            type="button"
            className="px-4 py-2 mr-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              'Register'
            )}
          </button>
        </div>
      </form>
      
      <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
        <p className="flex items-center">
          <svg className="w-4 h-4 mr-1 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          The system will capture the student's facial data for attendance tracking.
        </p>
      </div>
    </div>
  );
};

export default RegisterStudentBiometric;