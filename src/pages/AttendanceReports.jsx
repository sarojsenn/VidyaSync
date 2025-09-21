import { useState, useEffect, useRef } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import biometricService from '../services/biometricService';
import AlertBanner from '../components/common/AlertBanner';
import SectionSelector from '../components/common/SectionSelector';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend, PointElement, LineElement);

const AttendanceReports = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedSection, setSelectedSection] = useState('all');
  const [dateRange, setDateRange] = useState('30days');
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedView, setSelectedView] = useState('overview'); // 'overview', 'student', 'date'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [students, setStudents] = useState([]);
  
  // Date range options
  const dateRanges = [
    { value: '7days', label: 'Last 7 Days' },
    { value: '30days', label: 'Last 30 Days' },
    { value: '90days', label: 'Last 90 Days' },
    { value: 'alltime', label: 'All Time' }
  ];

  // Refs for charts (to export as images later)
  const attendanceChartRef = useRef(null);
  const studentTrendRef = useRef(null);
  const dailyAttendanceRef = useRef(null);

  useEffect(() => {
    // Animate in
    setTimeout(() => setIsVisible(true), 100);
    
    // Load data
    loadAttendanceData();
  }, [dateRange, selectedSection]);

  const loadAttendanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if API is available
      const isAvailable = await biometricService.isApiAvailable();
      if (!isAvailable) {
        await biometricService.startFlaskApiServer();
      }

      // Get attendance data
      const attendanceResponse = await biometricService.viewAttendance();
      if (attendanceResponse.success && attendanceResponse.data) {
        setAttendanceData(attendanceResponse.data);
        
        // Extract unique students
        const uniqueStudents = [...new Set(attendanceResponse.data.map(record => record.name))];
        setStudents(uniqueStudents.map(name => ({ id: name, name })));

        if (!selectedStudent && uniqueStudents.length > 0) {
          setSelectedStudent(uniqueStudents[0]);
        }
      } else {
        // If API fails, generate sample data
        generateSampleData();
      }
    } catch (error) {
      console.error('Error loading attendance data:', error);
      setError('Failed to load attendance data: ' + (error.message || 'Unknown error'));
      
      // Generate sample data
      generateSampleData();
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = () => {
    console.log('Generating sample attendance data for demonstration');
    
    // Generate a list of students
    const sampleStudents = [
      'Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Neha Singh', 
      'Rajesh Verma', 'Sunita Gupta', 'Vijay Malhotra', 'Ananya Reddy'
    ];
    
    // Generate dates for the past 30 days
    const sampleData = [];
    const currentDate = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(currentDate.getDate() - i);
      
      // For each date, generate 4-6 random attendance records
      const numRecords = Math.floor(Math.random() * 3) + 4;
      const studentsForDay = [...sampleStudents].sort(() => 0.5 - Math.random()).slice(0, numRecords);
      
      studentsForDay.forEach(name => {
        const hours = Math.floor(Math.random() * 4) + 9; // 9 AM to 12 PM
        const minutes = Math.floor(Math.random() * 60);
        const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;
        
        sampleData.push({
          id: sampleData.length + 1,
          name: name,
          date: date.toISOString().split('T')[0],
          time: timeStr,
          status: 'present'
        });
      });
    }
    
    setAttendanceData(sampleData);
    setStudents(sampleStudents.map(name => ({ id: name, name })));
    if (!selectedStudent) {
      setSelectedStudent(sampleStudents[0]);
    }
  };

  // Prepare data for Overall Attendance Rate chart
  const prepareOverallAttendanceData = () => {
    if (!attendanceData.length) return null;
    
    // Group by date and count unique students
    const dateAttendance = {};
    const allDates = [];
    
    // Generate a complete list of dates based on date range
    const endDate = new Date();
    let startDate = new Date();
    
    if (dateRange === '7days') {
      startDate.setDate(endDate.getDate() - 7);
    } else if (dateRange === '30days') {
      startDate.setDate(endDate.getDate() - 30);
    } else if (dateRange === '90days') {
      startDate.setDate(endDate.getDate() - 90);
    } else {
      // All time - use earliest record date
      const dates = attendanceData.map(record => new Date(record.date));
      startDate = new Date(Math.min(...dates));
    }
    
    // Create array of all dates in range
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      allDates.push(dateStr);
      dateAttendance[dateStr] = 0;
    }
    
    // Count attendance for each date
    attendanceData.forEach(record => {
      const recordDate = record.date;
      if (recordDate in dateAttendance) {
        dateAttendance[recordDate]++;
      }
    });
    
    // Prepare chart data
    return {
      labels: allDates,
      datasets: [
        {
          label: 'Students Present',
          data: allDates.map(date => dateAttendance[date]),
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
        },
      ],
    };
  };
  
  // Prepare data for Student Attendance Rate pie chart
  const prepareStudentAttendanceData = () => {
    if (!attendanceData.length) return null;
    
    // Count attendance frequency for each student
    const studentAttendance = {};
    attendanceData.forEach(record => {
      if (!(record.name in studentAttendance)) {
        studentAttendance[record.name] = 0;
      }
      studentAttendance[record.name]++;
    });
    
    // Get top 10 students by attendance
    const sortedStudents = Object.keys(studentAttendance)
      .sort((a, b) => studentAttendance[b] - studentAttendance[a])
      .slice(0, 10);
    
    // Generate colors
    const backgroundColors = [
      'rgba(255, 99, 132, 0.6)',
      'rgba(54, 162, 235, 0.6)',
      'rgba(255, 206, 86, 0.6)',
      'rgba(75, 192, 192, 0.6)',
      'rgba(153, 102, 255, 0.6)',
      'rgba(255, 159, 64, 0.6)',
      'rgba(255, 99, 132, 0.6)',
      'rgba(54, 162, 235, 0.6)',
      'rgba(255, 206, 86, 0.6)',
      'rgba(75, 192, 192, 0.6)',
    ];
    
    return {
      labels: sortedStudents,
      datasets: [
        {
          label: 'Attendance Count',
          data: sortedStudents.map(student => studentAttendance[student]),
          backgroundColor: backgroundColors,
          borderWidth: 1,
        },
      ],
    };
  };
  
  // Prepare data for Daily Attendance Rate chart (line chart)
  const prepareDailyAttendanceData = () => {
    if (!attendanceData.length) return null;
    
    // Group by day of week
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayAttendance = {0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0};
    const dayCounts = {0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0};
    
    // Count attendance by day of week
    attendanceData.forEach(record => {
      const date = new Date(record.date);
      const day = date.getDay();
      dayAttendance[day]++;
      dayCounts[day]++;
    });
    
    return {
      labels: daysOfWeek,
      datasets: [
        {
          label: 'Average Attendance',
          data: daysOfWeek.map((_, i) => dayAttendance[i]),
          fill: false,
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          tension: 0.4,
        },
      ],
    };
  };

  // Prepare data for Individual Student Attendance
  const prepareStudentTrendData = () => {
    if (!attendanceData.length || !selectedStudent) return null;
    
    // Filter records for selected student
    const studentRecords = attendanceData.filter(record => record.name === selectedStudent);
    
    // Group by date
    const dateRecords = {};
    studentRecords.forEach(record => {
      if (!(record.date in dateRecords)) {
        dateRecords[record.date] = 1;
      } else {
        dateRecords[record.date]++;
      }
    });
    
    // Sort dates
    const sortedDates = Object.keys(dateRecords).sort();
    
    return {
      labels: sortedDates,
      datasets: [
        {
          label: `${selectedStudent}'s Attendance`,
          data: sortedDates.map(date => dateRecords[date]),
          backgroundColor: 'rgba(153, 102, 255, 0.6)',
          borderColor: 'rgba(153, 102, 255, 1)',
          borderWidth: 1,
        },
      ],
    };
  };

  // Calculate attendance statistics
  const calculateStats = () => {
    if (!attendanceData.length) return { totalDays: 0, totalStudents: 0, avgAttendance: 0, highestDay: null };
    
    // Count unique dates and students
    const uniqueDates = [...new Set(attendanceData.map(record => record.date))];
    const uniqueStudents = [...new Set(attendanceData.map(record => record.name))];
    
    // Find day with highest attendance
    const dateCounts = {};
    attendanceData.forEach(record => {
      if (!(record.date in dateCounts)) {
        dateCounts[record.date] = 0;
      }
      dateCounts[record.date]++;
    });
    
    const highestDay = Object.keys(dateCounts).reduce((a, b) => dateCounts[a] > dateCounts[b] ? a : b, '');
    
    // Calculate average attendance
    const avgAttendance = uniqueDates.length > 0
      ? Math.round(attendanceData.length / uniqueDates.length)
      : 0;
    
    return {
      totalDays: uniqueDates.length,
      totalStudents: uniqueStudents.length,
      avgAttendance: avgAttendance,
      highestDay: {
        date: highestDay,
        count: dateCounts[highestDay]
      }
    };
  };

  // Export reports as PDF
  const exportReports = () => {
    alert('Export functionality will be implemented in future updates');
  };

  // Calculate statistics
  const stats = calculateStats();

  // Chart data
  const overallData = prepareOverallAttendanceData();
  const studentAttendanceData = prepareStudentAttendanceData();
  const dailyAttendanceData = prepareDailyAttendanceData();
  const studentTrendData = prepareStudentTrendData();

  return (
    <div className="space-y-6">
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${isVisible ? 'slide-in-top' : 'opacity-0'}`}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Reports</h1>
        <div className="flex gap-4">
          <SectionSelector selectedSection={selectedSection} setSelectedSection={setSelectedSection} />
          
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg"
          >
            {dateRanges.map(range => (
              <option key={range.value} value={range.value}>{range.label}</option>
            ))}
          </select>
        </div>
      </div>
      
      {error && <AlertBanner type="error" message={error} />}
      
      {/* Report views navigation */}
      <div className={`bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden ${isVisible ? 'slide-up stagger-1' : 'opacity-0'}`}>
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => setSelectedView('overview')}
            className={`px-6 py-3 text-sm font-medium text-center ${selectedView === 'overview' 
              ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setSelectedView('student')}
            className={`px-6 py-3 text-sm font-medium text-center ${selectedView === 'student' 
              ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Student Analysis
          </button>
          <button
            type="button"
            onClick={() => setSelectedView('date')}
            className={`px-6 py-3 text-sm font-medium text-center ${selectedView === 'date' 
              ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Date Trends
          </button>
          
          <div className="ml-auto pr-4">
            <button
              onClick={exportReports}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Export Reports
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${isVisible ? 'slide-up stagger-2' : 'opacity-0'}`}>
        <div className="card p-6 hover-lift transition-all duration-300">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Days Recorded</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalDays}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 hover-lift transition-all duration-300">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Students</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 hover-lift transition-all duration-300">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Avg. Daily Attendance</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.avgAttendance}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 hover-lift transition-all duration-300">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Highest Attendance Day</p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {stats.highestDay?.date ? new Date(stats.highestDay.date).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts based on selected view */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${isVisible ? 'slide-up stagger-3' : 'opacity-0'}`}>
        {/* Overview View */}
        {selectedView === 'overview' && (
          <>
            {/* Overall Attendance Rate Chart */}
            <div className="card p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Overall Attendance Trend</h3>
              <div className="h-80">
                {overallData ? (
                  <Bar 
                    ref={attendanceChartRef} 
                    data={overallData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top',
                        },
                        title: {
                          display: true,
                          text: 'Daily Attendance Count'
                        },
                      },
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400">No data available</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Student Attendance Rate Pie Chart */}
            <div className="card p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Student Attendance Distribution</h3>
              <div className="h-80">
                {studentAttendanceData ? (
                  <Pie 
                    data={studentAttendanceData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'right',
                        },
                        title: {
                          display: true,
                          text: 'Top Students by Attendance'
                        },
                      },
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400">No data available</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Daily Attendance Rate Line Chart */}
            <div className="card p-6 lg:col-span-2">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Attendance by Day of Week</h3>
              <div className="h-80">
                {dailyAttendanceData ? (
                  <Line 
                    ref={dailyAttendanceRef} 
                    data={dailyAttendanceData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top',
                        },
                        title: {
                          display: true,
                          text: 'Attendance Pattern by Day of Week'
                        },
                      },
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400">No data available</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Student Analysis View */}
        {selectedView === 'student' && (
          <>
            <div className="card p-6 lg:col-span-2">
              <div className="flex flex-col md:flex-row justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Student Attendance Analysis</h3>
                
                <select
                  value={selectedStudent || ''}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="mt-2 md:mt-0 block w-full md:w-auto pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg"
                >
                  {students.map(student => (
                    <option key={student.id} value={student.name}>{student.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="h-80">
                {studentTrendData ? (
                  <Bar 
                    ref={studentTrendRef} 
                    data={studentTrendData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top',
                        },
                        title: {
                          display: true,
                          text: `Attendance History for ${selectedStudent}`
                        },
                      },
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400">No data available for selected student</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Student Attendance Detail Table */}
            <div className="card p-6 lg:col-span-2">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Attendance Records</h3>
              
              <div className="mt-4 max-h-96 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Time</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                    {attendanceData
                      .filter(record => record.name === selectedStudent)
                      .sort((a, b) => new Date(b.date) - new Date(a.date))
                      .map((record, index) => (
                        <tr key={`${record.id}-${index}`} className={index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800/50'}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                            {new Date(record.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                            {record.time}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-800/20 dark:text-green-400">
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    
                    {attendanceData.filter(record => record.name === selectedStudent).length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-500 dark:text-gray-400">
                          No attendance records found for this student
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Date Trends View */}
        {selectedView === 'date' && (
          <>
            {/* Calendar Heatmap (Coming soon) */}
            <div className="card p-6 lg:col-span-2">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Attendance Calendar</h3>
              <div className="h-80 flex items-center justify-center">
                <p className="text-gray-500 dark:text-gray-400">Calendar heatmap visualization coming soon</p>
              </div>
            </div>
            
            {/* Daily Attendance Rate Line Chart */}
            <div className="card p-6 lg:col-span-2">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Attendance by Day of Week</h3>
              <div className="h-80">
                {dailyAttendanceData ? (
                  <Line 
                    data={dailyAttendanceData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top',
                        },
                        title: {
                          display: true,
                          text: 'Attendance Pattern by Day of Week'
                        },
                      },
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400">No data available</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
      
      {loading && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      )}
    </div>
  );
};

export default AttendanceReports;