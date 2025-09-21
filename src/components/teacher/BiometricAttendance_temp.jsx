import { useState, useEffect, useRef } from 'react';
import biometricService from '../../services/biometricService';

const BiometricAttendance = ({ onClose, onAttendanceUpdate }) => {
  const [status, setStatus] = useState('idle'); // idle, loading, active, completed, error
  const [message, setMessage] = useState('');
  const [detectedStudents, setDetectedStudents] = useState([]);
  const [timer, setTimer] = useState(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  
  // Start attendance session
  const startAttendance = async () => {
    try {
      setStatus('loading');
      setMessage('Initializing facial recognition system...');
      
      // Check if navigator.mediaDevices is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported in this browser. Please use Chrome, Firefox, or Edge.');
      }
      
      console.log('Requesting camera access...');
      
      try {
        // Start the webcam stream with more flexible constraints
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user"
          },
          audio: false
        });
        
        // Log success
        console.log('Camera access granted', stream);
        
        // Save stream to ref for later cleanup
        streamRef.current = stream;
        
        // Set stream to video element and ensure it plays
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play().catch(e => console.error('Error playing video:', e));
          };
        }
      } catch (cameraError) {
        console.error('Camera access error:', cameraError);
        throw new Error(`Camera access denied: ${cameraError.message}. Please check your browser permissions.`);
      }
      
      // Start the attendance session on the backend
      const response = await biometricService.startAttendanceSession();
      
      // If successful, update status
      setStatus('active');
      setMessage('Facial recognition active. Looking for students...');
      
      // Start timer
      startTimer();
      
      // Start polling for detected students
      pollDetectedStudents();
      
    } catch (error) {
      setStatus('error');
      setMessage(`Error starting attendance: ${error.message || 'Unknown error'}`);
      stopAttendance();
    }
  };
  
  // Stop attendance session
  const stopAttendance = async () => {
    try {
      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      // Stop webcam
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
      }
      
      if (status === 'active') {
        // Stop the backend session
        const response = await biometricService.stopAttendanceSession();
        
        setStatus('completed');
        setMessage('Attendance session completed.');
        
        // Update detected students list from the response if available
        if (response && response.students && response.students.length > 0) {
          setDetectedStudents(response.students);
        }
        
        // Notify parent component about attendance update
        if (onAttendanceUpdate) {
          onAttendanceUpdate();
        }
      }
    } catch (error) {
      setStatus('error');
      setMessage(`Error stopping attendance: ${error.message || 'Unknown error'}`);
    }
  };
  
  // Poll for detected students from the backend
  const pollDetectedStudents = async () => {
    try {
      // Use biometricService instead of direct fetch
      const response = await biometricService.getDetectedStudents();
      
      if (response.students && response.students.length > 0) {
        console.log('Real students detected from server:', response.students);
        setDetectedStudents(response.students);
      } else {
        console.log('No students detected yet from server');
      }
      
      // Continue polling if still active
      if (status === 'active') {
        setTimeout(pollDetectedStudents, 2000); // Poll every 2 seconds
      }
    } catch (error) {
      console.error('Error polling detected students:', error);
      
      // Continue polling despite errors
      if (status === 'active') {
        setTimeout(pollDetectedStudents, 5000); // Poll again after 5 seconds (longer delay on error)
      }
    }
  };
  
  // Start a timer to track session duration
  const startTimer = () => {
    setTimer(0);
    timerRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);
  };
  
  // Format time as mm:ss
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);
  
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Biometric Attendance</h2>
      
      <div className="mb-6">
        {status === 'idle' ? (
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Ready to start facial recognition attendance tracking?
            </p>
            <button
              onClick={startAttendance}
              className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200"
            >
              Start Attendance Session
            </button>
          </div>
        ) : status === 'loading' ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-300">{message}</p>
          </div>
        ) : status === 'active' ? (
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-700 dark:text-gray-300">Session time: {formatTime(timer)}</span>
              <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">
                Active
              </span>
            </div>
            
            <div className="mb-4 aspect-video bg-black rounded-lg overflow-hidden relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                controls={false}
                className="w-full h-full object-cover"
                onError={(e) => console.error("Video error:", e)}
              ></video>
              <div className="absolute top-4 right-4 bg-gray-900/70 text-white rounded-full px-3 py-1 text-sm">
                {detectedStudents.length} students detected
              </div>
              {!streamRef.current && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-white text-center p-4">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-white mx-auto mb-2"></div>
                    <p>Initializing camera...</p>
                    <p className="text-xs mt-2">Please ensure camera permissions are granted</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-end">
              <button
                onClick={stopAttendance}
                className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200"
              >
                Stop Session
              </button>
            </div>
          </div>
        ) : status === 'completed' ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">Attendance Complete!</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Successfully recorded attendance for {detectedStudents.length} students.
            </p>
            <div className="flex justify-center space-x-3">
              <button
                onClick={onClose}
                className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-medium py-2 px-4 rounded-lg transition-all duration-200"
              >
                Close
              </button>
              <button
                onClick={startAttendance}
                className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200"
              >
                Start New Session
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">Error</h3>
            <p className="text-red-600 dark:text-red-400 mb-4">{message}</p>
            <div className="flex justify-center space-x-3">
              <button
                onClick={onClose}
                className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-medium py-2 px-4 rounded-lg transition-all duration-200"
              >
                Close
              </button>
              <button
                onClick={startAttendance}
                className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
      
      {status === 'active' && detectedStudents.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Detected Students</h3>
          <div className="max-h-60 overflow-y-auto border dark:border-gray-700 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Confidence
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                {detectedStudents.map((student, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {student.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(student.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${student.confidence > 0.9 ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' : 
                          student.confidence > 0.7 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' : 
                          'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'}`}>
                        {Math.round(student.confidence * 100)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default BiometricAttendance;