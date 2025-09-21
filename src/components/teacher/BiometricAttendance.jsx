import React, { useState, useEffect, useRef } from 'react';
import biometricService from '../../services/biometricService';

const BiometricAttendance = ({ onClose, onAttendanceUpdate }) => {
  const [status, setStatus] = useState('idle'); // idle, loading, active, completed, error
  const [message, setMessage] = useState('');
  const [detectedStudents, setDetectedStudents] = useState([]);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);
  const pollRef = useRef(null);
  
  // Start attendance session
  const startAttendance = async () => {
    try {
      setStatus('loading');
      setMessage('Checking biometric system availability...');
      setDetectedStudents([]);
      
      // Check if API is available
      const isAvailable = await biometricService.isApiAvailable();
      
      if (!isAvailable) {
        setMessage('Biometric API is not available. Attempting to start server...');
        const serverStarted = await biometricService.startFlaskApiServer();
        
        if (!serverStarted) {
          throw new Error('Biometric API is not available. Please start the Flask server manually.');
        }
      }
      
      setMessage('Launching facial recognition system...');
      const response = await biometricService.launchOpenCVAttendance();
      
      if (response.success) {
        setStatus('active');
        setMessage('Facial recognition started. Please look at the camera.');
        startTimer();
        pollDetectedStudents();
      } else {
        throw new Error(response.error || 'Failed to launch attendance system');
      }
    } catch (error) {
      console.error('Error starting attendance:', error);
      setStatus('error');
      setMessage(`Failed to start: ${error.message}`);
    }
  };
  
  // Stop the attendance session
  const stopAttendance = async () => {
    try {
      // Clear timers
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      
      setStatus('loading');
      setMessage('Stopping attendance session...');
      
      const response = await biometricService.stopOpenCVAttendance();
      
      if (response.success) {
        setStatus('completed');
        setMessage('Attendance session completed successfully');
        
        if (response.students?.length > 0) {
          setDetectedStudents(response.students);
        }
        
        if (onAttendanceUpdate) {
          onAttendanceUpdate();
        }
      } else {
        throw new Error(response.error || 'Failed to stop attendance system');
      }
    } catch (error) {
      console.error('Error stopping attendance:', error);
      setStatus('error');
      setMessage(`Failed to stop: ${error.message}`);
    }
  };
  
  // Poll for detected students
  const pollDetectedStudents = () => {
    // Function to fetch detected students
    const fetchStudents = async () => {
      try {
        const response = await biometricService.getDetectedStudents();
        if (response.success && response.students) {
          setDetectedStudents(response.students);
        }
      } catch (error) {
        console.error('Error polling for students:', error);
      }
    };
    
    // Clear existing poll interval
    if (pollRef.current) clearInterval(pollRef.current);
    
    // Start polling and fetch initially
    pollRef.current = setInterval(fetchStudents, 2000);
    fetchStudents();
  };
  
  // Timer functions
  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer(0);
    timerRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);
  };
  
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (pollRef.current) clearInterval(pollRef.current);
      if (status === 'active') stopAttendance();
    };
  }, [status]);
  
  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Biometric Attendance</h2>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      {/* Status Display */}
      <div className="mb-6 p-4 rounded-lg bg-gray-100 dark:bg-gray-700">
        <div className="flex justify-between items-center mb-2">
          <span className="text-lg font-medium text-gray-700 dark:text-gray-300">Status:</span>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            status === 'idle' ? 'bg-gray-200 text-gray-700' :
            status === 'loading' ? 'bg-yellow-200 text-yellow-700' :
            status === 'active' ? 'bg-green-200 text-green-700' :
            status === 'completed' ? 'bg-blue-200 text-blue-700' :
            'bg-red-200 text-red-700'
          }`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        </div>
        
        {status === 'active' && (
          <div className="flex justify-between items-center mb-2">
            <span className="text-lg font-medium">Session Duration:</span>
            <span className="font-mono text-lg font-medium">{formatTimer(timer)}</span>
          </div>
        )}
        
        <p className="mt-2 text-gray-600 dark:text-gray-400">{message}</p>
      </div>
      
      {/* Controls */}
      <div className="mb-6 flex justify-center">
        {status === 'idle' || status === 'error' || status === 'completed' ? (
          <button
            onClick={startAttendance}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            Start Attendance
          </button>
        ) : status === 'active' ? (
          <button
            onClick={stopAttendance}
            className="px-6 py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700"
          >
            Stop Attendance
          </button>
        ) : (
          <button
            disabled
            className="px-6 py-3 bg-gray-400 text-white font-medium rounded-lg cursor-not-allowed"
          >
            Processing...
          </button>
        )}
      </div>
      
      {/* Detected Students List */}
      <div>
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">
          Detected Students {detectedStudents.length > 0 && `(${detectedStudents.length})`}
        </h3>
        
        {detectedStudents.length > 0 ? (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 max-h-60 overflow-y-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Time</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {detectedStudents.map((student, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3 text-sm text-gray-900">{student.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{student.time}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {student.confidence ? `${(student.confidence * 100).toFixed(1)}%` : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-8 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              {status === 'active' 
                ? 'No students detected yet. Waiting for facial recognition...'
                : status === 'completed'
                ? 'No students were detected during this session.'
                : 'Start attendance to detect students.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BiometricAttendance;