import { useState, useEffect } from 'react';
import AddStudentBiometric from '../components/teacher/AddStudentBiometric';
import SectionSelector from '../components/common/SectionSelector';
import AlertBanner from '../components/common/AlertBanner';
import biometricService from '../services/biometricService';

const StudentsPage = () => {
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [currentSection, setCurrentSection] = useState('All Students');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alertMessage, setAlertMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Sections for the students page
  const sections = [
    'All Students',
    'Recently Added',
    'Needs Registration'
  ];

  useEffect(() => {
    fetchStudents();
  }, [currentSection]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get students data from API based on current section
      let data;
      if (currentSection === 'All Students') {
        data = await biometricService.getAllStudents();
      } else if (currentSection === 'Recently Added') {
        data = await biometricService.getRecentlyAddedStudents();
      } else {
        data = await biometricService.getUnregisteredStudents();
      }
      
      setStudents(data);
    } catch (err) {
      console.error('Error fetching students data:', err);
      setError('Failed to load students data. Please try again later.');
      // Use fallback demo data
      setStudents([
        { id: '101', name: 'Aadarsh Kumar', section: 'CSE-A', year: '3rd', registered: true },
        { id: '102', name: 'Anudip Mondal', section: 'CSE-A', year: '3rd', registered: true },
        { id: '103', name: 'Saroj Sen', section: 'CSE-B', year: '3rd', registered: true },
        { id: '104', name: 'Soumava Das', section: 'CSE-A', year: '3rd', registered: true },
        { id: '105', name: 'Kaustav Das', section: 'CSE-B', year: '3rd', registered: false }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (data) => {
    try {
      // Add student via API
      await biometricService.addStudent(data);
      
      setShowAddStudentModal(false);
      setAlertMessage({
        type: 'success',
        text: `Student ${data.name} added successfully.`
      });
      
      // Refresh students data
      fetchStudents();
    } catch (err) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to add student. Please try again.'
      });
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (!confirm(`Are you sure you want to delete student ${studentId}?`)) {
      return;
    }

    try {
      await biometricService.deleteStudent(studentId);
      
      setAlertMessage({
        type: 'success',
        text: `Student deleted successfully.`
      });
      
      // Refresh students data
      fetchStudents();
    } catch (err) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to delete student. Please try again.'
      });
    }
  };

  // Filter students based on search query
  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    student.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Student Management</h1>
        <button
          onClick={() => setShowAddStudentModal(true)}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
        >
          Add New Student
        </button>
      </div>

      {alertMessage && (
        <AlertBanner 
          type={alertMessage.type} 
          message={alertMessage.text} 
          onClose={() => setAlertMessage(null)}
          className="mb-4"
        />
      )}

      <div className="mb-6">
        <SectionSelector
          sections={sections}
          currentSection={currentSection}
          onSectionChange={setCurrentSection}
        />

        <div className="mt-4">
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Search students by name or ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      ) : error && students.length === 0 ? (
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-lg text-center">
          <p className="text-gray-500 dark:text-gray-400">
            No students found matching your search criteria.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Section</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Year</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              {filteredStudents.map((student, idx) => (
                <tr key={student.id} className={idx % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{student.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{student.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{student.section}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{student.year}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${student.registered ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}`}>
                      {student.registered ? 'Registered' : 'Not Registered'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-4"
                      onClick={() => {/* View student details */}}
                    >
                      View
                    </button>
                    <button 
                      className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      onClick={() => handleDeleteStudent(student.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAddStudentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
            <AddStudentBiometric 
              onClose={() => setShowAddStudentModal(false)} 
              onAddStudent={handleAddStudent}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsPage;