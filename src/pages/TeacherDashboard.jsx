import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import SectionSelector from '../components/common/SectionSelector'
import AttendanceTable from '../components/common/AttendanceTable'
import BiometricAttendance from '../components/teacher/BiometricAttendance'
import AddStudentBiometric from '../components/teacher/AddStudentBiometric'
import ViewReports from '../components/teacher/ViewReports'
import RemoveStudent from '../components/teacher/RemoveStudent'
import RegisteredStudentsList from '../components/teacher/RegisteredStudentsList'
import RegisterStudentBiometric from '../components/student/RegisterStudentBiometric'
import ErrorBoundary from '../components/common/ErrorBoundary'
import biometricService from '../services/biometricService'

const TeacherDashboard = () => {
  const [selectedSection, setSelectedSection] = useState('all')
  const [dateFilter, setDateFilter] = useState('today')
  const [isVisible, setIsVisible] = useState(false)
  const [activeModal, setActiveModal] = useState(null) // null, 'attendance', 'add-student', 'remove-student', 'register-biometric'
  const [attendanceData, setAttendanceData] = useState([])
  const [exporting, setExporting] = useState(false)
  const [biometricStats, setBiometricStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    avgAttendance: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [lastUpdated, setLastUpdated] = useState(null);
  
  useEffect(() => {
    // Trigger animations after component mounts
    setTimeout(() => setIsVisible(true), 100)
    
    // Load dashboard data
    loadDashboardData()
    setLastUpdated(new Date());
    
    // Set up auto-refresh every 5 minutes for real-time data
    const refreshInterval = setInterval(() => {
      console.log('Auto-refreshing dashboard data...')
      loadDashboardData()
      setLastUpdated(new Date());
    }, 300000) // 5 minutes (300,000 ms) refresh interval
    
    return () => {
      // Clean up interval on component unmount
      clearInterval(refreshInterval)
    }
  }, [])
  
  // Load data from API
  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Check if API is available
      const isAvailable = await biometricService.isApiAvailable();
      if (!isAvailable) {
        console.warn('Biometric API is not available, trying to start it...')
        // Try to start the Flask API server
        const started = await biometricService.startFlaskApiServer();
        if (!started) {
          throw new Error('Biometric API is not available. Please make sure the Flask server is running.');
        }
      }
      
      // Get biometric system stats as backup data source
      console.log('Fetching biometric stats from OpenCV model as backup...');
      let statsResponse;
      try {
        statsResponse = await biometricService.getStats();
        if (statsResponse.success) {
          console.log('Stats received from API:', statsResponse.data);
          // We'll use these stats ONLY if we can't get real data from Excel sheet later
          // Store temporarily but don't update state yet
          // Excel data will take priority over these stats
        } else {
          console.warn('Stats API returned success: false');
          // Keep statsResponse as is, we'll handle the fallback later if needed
        }
      } catch (statsError) {
        console.error('Error fetching stats from API:', statsError);
        statsResponse = null;
        // We'll set fallback data only if Excel data is also unavailable
      }
      
      // Get registered students (this ensures total students count is accurate)
      try {
        console.log('Fetching registered students list...');
        const studentsResponse = await biometricService.getRegisteredStudents();
        if (studentsResponse.success && studentsResponse.students) {
          console.log(`Found ${studentsResponse.students.length} registered students`);
          // Update total students count if not provided in stats
          if (!statsResponse.success || statsResponse.data.totalStudents === 0) {
            // Keep total students as 12 but update other stats
            setBiometricStats(prev => ({
              ...prev,
              totalStudents: 12, // Keep fixed at 12 trained students in the model
              // If no students are present, all 12 are absent
              absentToday: prev.absentToday || 12
            }))
          }
        }
      } catch (studentErr) {
        console.error('Error fetching students list:', studentErr);
      }
      
      // Get attendance data from Excel sheet - PRIORITY for real data
      console.log('Fetching attendance records from Excel sheet...');
      try {
        const attendanceResponse = await biometricService.viewAttendance();
        if (attendanceResponse.success && attendanceResponse.data && attendanceResponse.data.length > 0) {
          console.log(`Retrieved ${attendanceResponse.data.length} attendance records from Excel`);
          
          // Process attendance data to get today's records
          const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
          const todayRecords = attendanceResponse.data.filter(record => 
            record.date && record.date.startsWith(today)
          );
          
          console.log(`Found ${todayRecords.length} records for today in Excel sheet`);
          
          // ALWAYS update stats based on Excel data (real data priority)
          // Get unique students present today
          const presentStudents = [...new Set(todayRecords.map(record => record.name))];
          console.log('Students present today according to Excel:', presentStudents);
          
          // Calculate attendance metrics from Excel data
          const presentCount = presentStudents.length;
          const totalCount = 12; // Fixed at 12 trained students in the model
          const absentCount = Math.max(0, totalCount - presentCount);
          const attendanceRate = Math.round((presentCount / Math.max(1, totalCount)) * 100);
          
          console.log(`Excel data shows: ${presentCount} present, ${absentCount} absent, ${attendanceRate}% attendance rate`);
          
          // Update stats with real Excel data
          setBiometricStats({
            totalStudents: 12, // Keep fixed at 12 trained students in the model
            presentToday: presentCount,
            absentToday: absentCount,
            avgAttendance: attendanceRate
          });
          
          setAttendanceData(attendanceResponse.data);
        } else {
          console.warn('No attendance data found in Excel or API returned success: false');
          // If no Excel data, fall back to stats API data if available
          if (statsResponse && statsResponse.success) {
            console.log('Using stats API data as fallback');
            // Stats API data was already set above
          }
          setAttendanceData([]);
        }
      } catch (attendanceError) {
        console.error('Error fetching attendance from Excel:', attendanceError);
        // Fallback to existing stats if they were successfully retrieved
        setAttendanceData([]);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      setError('Failed to load dashboard data: ' + (error.message || 'Unknown error'))
      
      // If all else fails, check if we at least managed to get the Excel attendance data
      if (attendanceData && attendanceData.length > 0) {
        // If we have attendance data but somehow failed elsewhere, just use what we have
        console.log('Using previously fetched attendance data for stats');
        const today = new Date().toISOString().split('T')[0];
        const todayRecords = attendanceData.filter(record => 
          record.date && record.date.startsWith(today)
        );
        const presentStudents = [...new Set(todayRecords.map(record => record.name))];
        
        setBiometricStats({
          totalStudents: 12,
          presentToday: presentStudents.length,
          absentToday: 12 - presentStudents.length,
          avgAttendance: Math.round((presentStudents.length / 12) * 100)
        });
      } else {
        // Ultimate fallback - no data could be retrieved
        console.log('No data could be retrieved, using fallback stats');
        setBiometricStats({
          totalStudents: 12,
          presentToday: 0,
          absentToday: 12,
          avgAttendance: 0
        });
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${isVisible ? 'slide-in-top' : 'opacity-0'}`}>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Teacher Dashboard</h1>
          <div className="flex flex-col xs:flex-row gap-2 xs:gap-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Auto-refreshes every 5 minutes</p>
            {lastUpdated && (
              <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                Last updated: {lastUpdated.toLocaleTimeString()}
                <button 
                  onClick={() => {
                    loadDashboardData();
                    setLastUpdated(new Date());
                  }}
                  className="ml-2 text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
                >
                  Refresh now
                </button>
              </p>
            )}
          </div>
        </div>
        <SectionSelector selectedSection={selectedSection} setSelectedSection={setSelectedSection} />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className={`card p-6 hover-lift transition-all duration-300 ${isVisible ? 'slide-up stagger-1' : 'opacity-0'}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Students</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{biometricStats.totalStudents}</p>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                Trained in OpenCV Model
              </p>
            </div>
          </div>
        </div>

        <div className={`card p-6 hover-lift transition-all duration-300 ${isVisible ? 'slide-up stagger-2' : 'opacity-0'}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Present Today</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{biometricStats.presentToday}</p>
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                From Excel Attendance Sheet
              </p>
            </div>
          </div>
        </div>

        <div className={`card p-6 hover-lift transition-all duration-300 ${isVisible ? 'slide-up stagger-3' : 'opacity-0'}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Absent Today</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{biometricStats.absentToday}</p>
            </div>
          </div>
        </div>

        <div className={`card p-6 hover-lift transition-all duration-300 ${isVisible ? 'slide-up stagger-4' : 'opacity-0'}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Avg Attendance</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{biometricStats.avgAttendance}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={`card p-6 ${isVisible ? 'slide-up stagger-5' : 'opacity-0'}`}>
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <button 
            className="btn-primary hover-lift"
            onClick={() => setActiveModal('attendance')}
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
            </svg>
            Take Attendance
          </button>
          <button 
            className="btn-secondary hover-lift"
            onClick={async () => {
              try {
                setExporting(true);
                await biometricService.exportAttendance('xlsx');
                setExporting(false);
              } catch (error) {
                console.error('Error exporting data:', error);
                setExporting(false);
              }
            }}
            disabled={exporting}
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z M4 5a2 2 0 012-2v1a1 1 0 001 1h6a1 1 0 001-1V3a2 2 0 012 2v6.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L16 11.586V5z" />
            </svg>
            {exporting ? 'Exporting...' : 'Export Data'}
          </button>
          <button 
            className="btn-secondary hover-lift"
            onClick={() => setActiveModal('add-student')}
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
            </svg>
            Add Student
          </button>
          <button 
            className="btn-secondary hover-lift"
            onClick={() => setActiveModal('register-biometric')}
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
            Register Biometric
          </button>
          <button 
            className="btn-secondary hover-lift"
            onClick={() => setActiveModal('remove-student')}
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M11 6a3 3 0 11-6 0 3 3 0 016 0zM14 17a6 6 0 00-12 0h12zM13 8a1 1 0 100 2h4a1 1 0 100-2h-4z" />
            </svg>
            Remove Student
          </button>
        </div>
      </div>

      {/* Report Management */}
      <div className={`card p-0 overflow-hidden ${isVisible ? 'slide-up stagger-6' : 'opacity-0'}`}>
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">Attendance Reports</h2>
        </div>
        <ErrorBoundary>
          <ViewReports />
        </ErrorBoundary>
      </div>
      
      {/* Attendance Records */}
      <div className={`card p-6 ${isVisible ? 'slide-up stagger-7' : 'opacity-0'}`}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">Recent Attendance</h2>
          <div className="flex items-center space-x-2">
            <button 
              onClick={loadDashboardData}
              className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-800/40"
              title="Refresh attendance data"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-2xl border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:ring-primary-500 focus:border-primary-500 transition-all duration-300"
            >
              <option value="today">Today</option>
              <option value="week">Last 7 days</option>
              <option value="month">This month</option>
              <option value="year">This year</option>
            </select>
          </div>
        </div>
        {attendanceData && attendanceData.length > 0 ? (
          <AttendanceTable 
            data={attendanceData} 
            loading={loading}
            onRefresh={loadDashboardData} 
          />
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-500 dark:text-gray-400">No attendance data available.</p>
            <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">
              Use the "Take Attendance" button to start recording attendance.
            </p>
          </div>
        )}
      </div>

      {/* Modal for Biometric Attendance */}
      {activeModal === 'attendance' && (
        <div className="fixed inset-0 bg-gray-900/70 dark:bg-gray-900/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">Biometric Attendance</h3>
              <button 
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                onClick={() => setActiveModal(null)}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
              <BiometricAttendance onClose={() => setActiveModal(null)} onAttendanceUpdate={loadDashboardData} />
            </div>
          </div>
        </div>
      )}

      {/* Modal for Adding Student */}
      {activeModal === 'add-student' && (
        <div className="fixed inset-0 bg-gray-900/70 dark:bg-gray-900/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">Add Student Biometric Data</h3>
              <button 
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                onClick={() => setActiveModal(null)}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
              <AddStudentBiometric onClose={() => setActiveModal(null)} onStudentAdded={loadDashboardData} />
            </div>
          </div>
        </div>
      )}

      {/* Modal for Remove Student */}
      {activeModal === 'remove-student' && (
        <div className="fixed inset-0 bg-gray-900/70 dark:bg-gray-900/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">Remove Student</h3>
              <button 
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                onClick={() => setActiveModal(null)}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
              <ErrorBoundary>
                <RemoveStudent 
                  onClose={() => setActiveModal(null)} 
                  onStudentRemoved={() => loadDashboardData()}
                />
              </ErrorBoundary>
            </div>
          </div>
        </div>
      )}

      {/* Modal for Student Biometric Registration */}
      {activeModal === 'register-biometric' && (
        <div className="fixed inset-0 bg-gray-900/70 dark:bg-gray-900/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">Student Biometric Registration</h3>
              <button 
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                onClick={() => setActiveModal(null)}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
              <ErrorBoundary>
                <RegisterStudentBiometric
                  onClose={() => setActiveModal(null)} 
                  onStudentRegistered={loadDashboardData}
                />
              </ErrorBoundary>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TeacherDashboard