import { useState, useEffect } from 'react'
import AlertBanner from '../components/common/AlertBanner'
import { GOVERNMENT_SCHEMES } from '../utils/constants'

const StudentDashboard = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [attendanceData] = useState({
    overall: 72, // This would trigger the alert banner
    monthlyAttendance: 85,
    trends: [
      { date: 'May 1', attendance: 1 },
      { date: 'May 2', attendance: 1 },
      { date: 'May 3', attendance: 0 },
      { date: 'May 4', attendance: 1 },
      { date: 'May 5', attendance: 1 },
    ],
    recent: [
      { date: '2023-05-15', status: 'present', subject: 'Mathematics' },
      { date: '2023-05-14', status: 'absent', subject: 'Science' },
      { date: '2023-05-13', status: 'present', subject: 'English' },
      { date: '2023-05-12', status: 'present', subject: 'History' },
      { date: '2023-05-11', status: 'late', subject: 'Geography' },
    ]
  })

  useEffect(() => {
    // Trigger animations after component mounts
    setTimeout(() => setIsVisible(true), 100)
  }, [])

  const getStatusBadge = (status) => {
    const statusColors = {
      present: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
      absent: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
      late: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const getEligibleSchemes = () => {
    return GOVERNMENT_SCHEMES.filter(scheme => attendanceData.overall >= scheme.eligibilityMinAttendance)
  }

  const getIneligibleSchemes = () => {
    return GOVERNMENT_SCHEMES.filter(scheme => attendanceData.overall < scheme.eligibilityMinAttendance)
  }

  return (
    <div className="space-y-6">
      <h1 className={`text-2xl font-bold text-gray-900 dark:text-white ${isVisible ? 'slide-in-top' : 'opacity-0'}`}>Student Dashboard</h1>
      
      {attendanceData.overall < 75 && (
        <div className={`${isVisible ? 'slide-up stagger-1' : 'opacity-0'}`}>
          <AlertBanner 
            message="Your attendance is below 75%. This may affect your eligibility for government schemes and academic progression."
            type="warning"
            actionText="View Improvement Tips"
            onAction={() => console.log('Show improvement tips modal')}
          />
        </div>
      )}

      {/* Attendance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`card p-6 hover-lift transition-all duration-300 ${isVisible ? 'slide-up stagger-2' : 'opacity-0'}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className={`w-8 h-8 ${attendanceData.overall >= 75 ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'} rounded-2xl flex items-center justify-center`}>
                <svg className={`w-5 h-5 ${attendanceData.overall >= 75 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Overall Attendance</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{attendanceData.overall}%</p>
            </div>
          </div>
        </div>

        <div className={`card p-6 hover-lift transition-all duration-300 ${isVisible ? 'slide-up stagger-3' : 'opacity-0'}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 7V3a1 1 0 012 0v4h2V3a1 1 0 112 0v4h2a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2h2zM6 11v6h12v-6H6z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">This Month</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{attendanceData.monthlyAttendance}%</p>
            </div>
          </div>
        </div>

        <div className={`card p-6 hover-lift transition-all duration-300 ${isVisible ? 'slide-up stagger-4' : 'opacity-0'}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Classes Today</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">6</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Attendance */}
      <div className={`card p-6 ${isVisible ? 'slide-up stagger-5' : 'opacity-0'}`}>
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Recent Attendance</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              {attendanceData.recent.map((record, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {record.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {record.subject}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {getStatusBadge(record.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Government Schemes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Eligible Schemes */}
        <div className={`card p-6 ${isVisible ? 'slide-up stagger-6' : 'opacity-0'}`}>
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Eligible Schemes
          </h2>
          <div className="space-y-4">
            {getEligibleSchemes().map((scheme, index) => (
              <div key={scheme.id} className={`p-4 bg-green-50 dark:bg-green-900/20 rounded-2xl border border-green-200 dark:border-green-800 hover-lift transition-all duration-300 ${isVisible ? `slide-up stagger-${7 + index}` : 'opacity-0'}`}>
                <h3 className="font-medium text-green-800 dark:text-green-200">{scheme.name}</h3>
                <p className="text-sm text-green-600 dark:text-green-300 mt-1">{scheme.description}</p>
                <div className="mt-2">
                  <div className="flex flex-wrap gap-1">
                    {scheme.benefits.map((benefit, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200">
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ineligible Schemes */}
        {getIneligibleSchemes().length > 0 && (
          <div className="card p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
              </svg>
              Improve Attendance For
            </h2>
            <div className="space-y-4">
              {getIneligibleSchemes().map((scheme) => (
                <div key={scheme.id} className="p-4 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-200 dark:border-red-800">
                  <h3 className="font-medium text-red-800 dark:text-red-200">{scheme.name}</h3>
                  <p className="text-sm text-red-600 dark:text-red-300 mt-1">{scheme.description}</p>
                  <p className="text-sm text-red-600 dark:text-red-300 mt-2">
                    <strong>Required:</strong> {scheme.eligibilityMinAttendance}% attendance
                    <span className="ml-2 text-xs">
                      (Need {scheme.eligibilityMinAttendance - attendanceData.overall}% more)
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default StudentDashboard