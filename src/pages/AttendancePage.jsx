import { useState, useEffect } from 'react';
import BiometricAttendance from '../components/teacher/BiometricAttendance';
import SectionSelector from '../components/common/SectionSelector';
import AlertBanner from '../components/common/AlertBanner';
import biometricService from '../services/biometricService';

const AttendancePage = () => {
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [currentSection, setCurrentSection] = useState('Today\'s Attendance');
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alertMessage, setAlertMessage] = useState(null);

  // Sections for the attendance page
  const sections = [
    'Today\'s Attendance',
    'Previous Records',
    'Manual Entry'
  ];

  useEffect(() => {
    fetchAttendanceData();
  }, [currentSection]);

  const fetchAttendanceData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let data;
      if (currentSection === 'Today\'s Attendance') {
        data = await biometricService.getTodayAttendance();
      } else if (currentSection === 'Previous Records') {
        data = await biometricService.getPreviousAttendance();
      } else {
        data = [];
      }
      
      setAttendanceData(data);
    } catch (err) {
      console.error('Error fetching attendance data:', err);
      setError('Failed to load attendance data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleAttendanceUpdate = (data) => {
    setShowAttendanceModal(false);
    setAlertMessage({
      type: 'success',
      text: `Attendance recorded for ${data.length} students.`
    });
    
    // Refresh attendance data
    fetchAttendanceData();
  };

  const handleManualEntry = async (formData) => {
    try {
      // Logic for manual attendance entry
      await biometricService.addManualAttendance(formData);
      setAlertMessage({
        type: 'success',
        text: 'Manual attendance entry added successfully.'
      });
      fetchAttendanceData();
    } catch (err) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to add manual attendance entry. Please try again.'
      });
    }
  };

  // Render attendance table
  const renderAttendanceTable = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg my-4">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      );
    }

    if (attendanceData.length === 0) {
      return (
        <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-lg text-center my-4">
          <p className="text-gray-500 dark:text-gray-400">
            No attendance records found for this section.
          </p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto mt-6">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Time In</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
            {attendanceData.map((record, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{record.studentId}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{record.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{record.date}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{record.timeIn}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${record.status === 'Present' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                    {record.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Render manual entry form
  const renderManualEntryForm = () => {
    return (
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mt-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Manual Attendance Entry</h3>
        <form onSubmit={(e) => {
          e.preventDefault();
          const formData = {
            studentId: e.target.studentId.value,
            name: e.target.studentName.value,
            date: e.target.date.value,
            timeIn: e.target.timeIn.value,
            status: e.target.status.value
          };
          handleManualEntry(formData);
        }}>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Student ID</label>
              <input
                type="text"
                name="studentId"
                id="studentId"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="studentName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Student Name</label>
              <input
                type="text"
                name="studentName"
                id="studentName"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
              <input
                type="date"
                name="date"
                id="date"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                defaultValue={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            <div>
              <label htmlFor="timeIn" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Time In</label>
              <input
                type="time"
                name="timeIn"
                id="timeIn"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                defaultValue={new Date().toTimeString().slice(0, 5)}
                required
              />
            </div>
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select
                name="status"
                id="status"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex items-center justify-end">
              <button
                type="submit"
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
              >
                Add Entry
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Attendance Management</h1>
        <button
          onClick={() => setShowAttendanceModal(true)}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
        >
          Record Biometric Attendance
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

      <SectionSelector
        sections={sections}
        currentSection={currentSection}
        onSectionChange={setCurrentSection}
        className="mb-6"
      />

      {currentSection === 'Manual Entry' 
        ? renderManualEntryForm() 
        : renderAttendanceTable()
      }

      {showAttendanceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
            <BiometricAttendance 
              onClose={() => setShowAttendanceModal(false)} 
              onAttendanceUpdate={handleAttendanceUpdate}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;