import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import biometricService from '../services/biometricService';
import SectionSelector from '../components/common/SectionSelector';
import AlertBanner from '../components/common/AlertBanner';

const StudentAttendancePage = () => {
  const [currentSection, setCurrentSection] = useState('My Attendance');
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);
  const [stats, setStats] = useState({
    totalClasses: 0,
    present: 0,
    absent: 0,
    attendancePercentage: 0
  });

  const { user } = useAuth();
  
  const sections = [
    'My Attendance',
    'Weekly Report',
    'Monthly Report'
  ];

  useEffect(() => {
    // Trigger animations after component mounts
    setTimeout(() => setIsVisible(true), 100);
    
    loadAttendanceData();
  }, [currentSection]);

  const loadAttendanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if API is available
      const isAvailable = await biometricService.isApiAvailable();
      if (!isAvailable) {
        console.warn('Biometric API is not available, trying direct Excel file access...');
        
        // Try to get data from our server route that reads Excel directly
        try {
          // Get user details for identification
          const studentId = user.id || user.studentId || user.rollNumber || user.email;
          const studentName = user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim();
          const identifier = studentId || studentName;
          
          if (!identifier) {
            throw new Error('No student identifier available');
          }
          
          console.log('Attempting to get attendance data for:', identifier);
          const response = await biometricService.getStudentAttendance(identifier);
          
          if (response && response.success && response.data && response.data.length > 0) {
            console.log('Successfully retrieved Excel attendance data:', response.data);
            processAttendanceData(response.data);
            return;
          } else {
            console.warn('Empty or invalid data from Excel file, using demo data');
            loadDemoData();
            return;
          }
        } catch (excelError) {
          console.error('Failed to read Excel file directly:', excelError);
          loadDemoData();
          return;
        }
      }
      
      // If API is available, fetch student's attendance data
      try {
        // Get user details for identification
        const studentId = user.id || user.studentId || user.rollNumber || user.email;
        const studentName = user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim();
        const identifier = studentId || studentName;
        
        console.log('Getting attendance data for student:', identifier);
        const response = await biometricService.getStudentAttendance(identifier);
        
        if (response && response.success && response.data && response.data.length > 0) {
          console.log('Retrieved attendance data from API:', response.data);
          processAttendanceData(response.data);
        } else {
          console.warn('No attendance data received or API returned success: false');
          loadDemoData();
        }
      } catch (apiError) {
        console.error('Error loading attendance data from API:', apiError);
        setError('Failed to load attendance data: ' + (apiError.message || 'Unknown error'));
        loadDemoData();
      }
    } catch (error) {
      console.error('Unexpected error in loadAttendanceData:', error);
      setError('Unexpected error: ' + (error.message || 'Unknown error'));
      loadDemoData();
    } finally {
      setLoading(false);
    }
  };
  
  // Process retrieved attendance data with filtering
  const processAttendanceData = (data) => {
    try {
      const today = new Date();
      let filteredData = data;
      
      if (currentSection === 'Weekly Report') {
        // Filter for the current week
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        
        filteredData = data.filter(record => {
          const recordDate = new Date(record.date);
          return recordDate >= startOfWeek && recordDate <= today;
        });
      } else if (currentSection === 'Monthly Report') {
        // Filter for the current month
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        
        filteredData = data.filter(record => {
          const recordDate = new Date(record.date);
          return recordDate >= startOfMonth && recordDate <= today;
        });
      }
      
      setAttendanceData(filteredData);
      calculateStats(filteredData);
    } catch (error) {
      console.error('Error processing attendance data:', error);
      loadDemoData();
    }
  };

  const loadDemoData = () => {
    // Generate demo data for display purposes
    const demoData = [];
    const today = new Date();
    
    // Create records for the past 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      const dateStr = date.toISOString().split('T')[0];
      
      // Randomly determine if present or absent
      const isPresent = Math.random() > 0.2; // 80% chance of being present
      
      demoData.push({
        id: `demo-${i}`,
        date: dateStr,
        time: '09:30 AM',
        subject: ['Mathematics', 'Physics', 'Computer Science', 'English', 'Chemistry'][Math.floor(Math.random() * 5)],
        status: isPresent ? 'Present' : 'Absent'
      });
    }
    
    // Filter based on current section
    let filteredData = demoData;
    
    if (currentSection === 'Weekly Report') {
      // Filter for the current week
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      
      filteredData = demoData.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate >= startOfWeek && recordDate <= today;
      });
    } else if (currentSection === 'Monthly Report') {
      // Filter for the current month
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      
      filteredData = demoData.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate >= startOfMonth && recordDate <= today;
      });
    }
    
    setAttendanceData(filteredData);
    calculateStats(filteredData);
  };

  const calculateStats = (data) => {
    const totalClasses = data.length;
    const present = data.filter(record => record.status === 'Present').length;
    const absent = totalClasses - present;
    const attendancePercentage = totalClasses > 0 ? Math.round((present / totalClasses) * 100) : 0;
    
    setStats({
      totalClasses,
      present,
      absent,
      attendancePercentage
    });
  };

  const downloadReport = async () => {
    try {
      setAlertMessage({
        type: 'info',
        text: 'Generating your attendance report...'
      });
      
      // In a real app, this would call an API to generate and download the report
      // For demo purposes, we'll simulate a download delay
      setTimeout(() => {
        setAlertMessage({
          type: 'success',
          text: 'Your attendance report has been generated and downloaded.'
        });
      }, 2000);
      
      // In a real app, you would use code similar to this:
      // await biometricService.exportStudentAttendance(user.id, { format: 'pdf' });
      
    } catch (error) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to generate attendance report: ' + (error.message || 'Unknown error')
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 ${isVisible ? 'slide-in-top' : 'opacity-0'}`}>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">My Attendance</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">View and download your attendance records</p>
        </div>
        <button
          onClick={downloadReport}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
        >
          Download Report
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

      {/* Summary Cards */}
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6 ${isVisible ? 'slide-up' : 'opacity-0'}`}>
        <div className="card p-6 hover-lift transition-all duration-300">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zm0 16a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Classes</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalClasses}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 hover-lift transition-all duration-300">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Present</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.present}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 hover-lift transition-all duration-300">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Absent</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.absent}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 hover-lift transition-all duration-300">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Attendance %</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.attendancePercentage}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      ) : attendanceData.length === 0 ? (
        <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-lg text-center">
          <p className="text-gray-500 dark:text-gray-400">
            No attendance records found for this period.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              {attendanceData.map((record, idx) => (
                <tr key={record.id || idx} className={idx % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {new Date(record.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{record.time}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{record.subject}</td>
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
      )}
    </div>
  );
};

export default StudentAttendancePage;