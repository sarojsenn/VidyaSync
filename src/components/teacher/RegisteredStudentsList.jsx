import { useState, useEffect } from 'react';
import biometricService from '../../services/biometricService';

const RegisteredStudentsList = ({ onRefresh }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStudents();
  }, []);

  // Function to load registered students from the biometric system
  const loadStudents = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get registered students from the OpenCV model
      const response = await biometricService.getRegisteredStudents();
      
      if (response.success && response.students) {
        setStudents(response.students);
      } else {
        setStudents([]);
        setError('No registered students found');
      }
    } catch (err) {
      console.error('Error loading registered students:', err);
      setError(err.message || 'Failed to load registered students');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  // Refresh the student list (can be triggered by parent)
  useEffect(() => {
    if (onRefresh) {
      loadStudents();
    }
  }, [onRefresh]);

  if (loading) {
    return (
      <div className="p-4 flex justify-center">
        <div className="animate-pulse flex space-x-4 items-center">
          <div className="w-10 h-10 bg-purple-200 dark:bg-purple-900/30 rounded-full"></div>
          <div className="flex-1 space-y-4 py-1">
            <div className="h-4 bg-purple-200 dark:bg-purple-900/30 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-purple-200 dark:bg-purple-900/30 rounded"></div>
              <div className="h-4 bg-purple-200 dark:bg-purple-900/30 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && students.length === 0) {
    return (
      <div className="p-6 border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400">
        <h3 className="text-lg font-medium mb-2">Error Loading Students</h3>
        <p>{error}</p>
        <button 
          className="mt-3 px-4 py-2 bg-red-100 hover:bg-red-200 dark:bg-red-800 dark:hover:bg-red-700 text-red-700 dark:text-red-300 rounded-lg"
          onClick={loadStudents}
        >
          Retry
        </button>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-200 mb-2">No Students Registered</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          No students have been registered in the biometric system yet.
          Use the "Add Student" button to register students for attendance tracking.
        </p>
        <button 
          className="px-4 py-2 bg-purple-100 hover:bg-purple-200 dark:bg-purple-800/50 dark:hover:bg-purple-700/50 text-purple-700 dark:text-purple-300 rounded-lg"
          onClick={loadStudents}
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Registered Students
        </h3>
        <button 
          className="px-3 py-1 text-sm bg-purple-100 hover:bg-purple-200 dark:bg-purple-800/50 dark:hover:bg-purple-700/50 text-purple-700 dark:text-purple-300 rounded-lg flex items-center"
          onClick={loadStudents}
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-100 dark:bg-gray-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                ID
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Name
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Registration Date
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
            {students.map((student, index) => (
              <tr key={student.id || index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {student.id || index + 1}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  {student.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {student.registeredDate || "Not available"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RegisteredStudentsList;