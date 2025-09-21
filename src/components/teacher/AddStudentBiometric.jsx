import React, { useState } from 'react';
import biometricService from '../../services/biometricService';

const AddStudentBiometric = ({ onClose, onStudentAdded }) => {
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!studentName.trim()) {
      setError('Student name is required');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setStatus('loading');
      
      // Launch terminal to add student biometric data
      const response = await biometricService.addStudentViaTerminal(studentName);
      
      if (response.success) {
        setSuccess(true);
        setStatus('success');
        setStudentName('');
        setStudentId('');
        
        // Notify parent component
        if (onStudentAdded) {
          onStudentAdded();
        }
        
        // Auto-close after success (optional)
        // setTimeout(() => onClose(), 3000);
      } else {
        throw new Error(response.message || 'Failed to add student');
      }
    } catch (error) {
      console.error('Error adding student:', error);
      setError(error.message || 'Failed to add student biometric data');
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-lg mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Add Student Biometric Data</h2>
      
      {status === 'success' && (
        <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p>Student biometric registration process started successfully!</p>
          </div>
          <p className="mt-2 text-sm">Please follow the instructions in the terminal window that opened.</p>
          <p className="mt-1 text-sm">The student will need to look at the camera to capture their facial data.</p>
        </div>
      )}
      
      {status === 'error' && (
        <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p>{error}</p>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label htmlFor="studentName" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Student Name
          </label>
          <input
            type="text"
            id="studentName"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Enter student full name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            disabled={loading}
            required
          />
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Enter the student's full name as it should appear in the attendance system
          </p>
        </div>
        
        <div className="mb-6">
          <label htmlFor="studentId" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Student ID (Optional)
          </label>
          <input
            type="text"
            id="studentId"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Enter student ID (optional)"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            disabled={loading}
          />
        </div>
        
        <div className="flex justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
            disabled={loading}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              'Start Registration'
            )}
          </button>
        </div>
        
        {status === 'idle' && (
          <div className="mt-6 p-4 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-lg">
            <p className="text-sm">
              <strong>Note:</strong> This will open a separate terminal window with a camera interface.
              The student will need to follow the prompts to capture their facial data.
            </p>
          </div>
        )}
      </form>
    </div>
  );
};

export default AddStudentBiometric;
