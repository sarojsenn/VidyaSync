import { useState, useEffect } from 'react';
import AlertBanner from '../components/common/AlertBanner';
import { useAuth } from '../hooks/useAuth.jsx';

const Settings = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  
  // General settings
  const [generalSettings, setGeneralSettings] = useState({
    notificationsEnabled: true,
    emailNotifications: true,
    autoExport: false,
    darkMode: window.localStorage.getItem('theme') === 'dark',
    language: 'english',
  });
  
  // Attendance settings
  const [attendanceSettings, setAttendanceSettings] = useState({
    confidenceThreshold: 40,
    markAbsentAfter: 15, // minutes
    attendancePeriod: {
      start: '09:00',
      end: '17:00'
    },
    autoMarkAbsent: true,
    requireLocation: false,
    requirePhoto: true
  });
  
  // User profile settings
  const [profileSettings, setProfileSettings] = useState({
    name: '',
    email: '',
    phone: '',
    institute: '',
    department: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // API settings (for admins only)
  const [apiSettings, setApiSettings] = useState({
    apiKey: '',
    endpoint: 'http://localhost:5001/api',
    timeoutSeconds: 30,
    enableLogging: true
  });

  useEffect(() => {
    // Animate in
    setTimeout(() => setIsVisible(true), 100);
    
    // Load settings
    loadSettings();
  }, []);
  
  const loadSettings = async () => {
    setLoading(true);
    
    try {
      // In a real application, we would fetch settings from the backend
      // For now, we'll simulate loading with a timeout and populate with defaults
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Load user details if available
      if (user) {
        setProfileSettings(prev => ({
          ...prev,
          name: user.name || '',
          email: user.email || '',
          institute: user.institute || 'VidyaSync Academy',
          department: user.department || 'Computer Science'
        }));
      }
      
      // Load other settings from localStorage if available
      const savedGeneralSettings = localStorage.getItem('generalSettings');
      const savedAttendanceSettings = localStorage.getItem('attendanceSettings');
      
      if (savedGeneralSettings) {
        setGeneralSettings(JSON.parse(savedGeneralSettings));
      }
      
      if (savedAttendanceSettings) {
        setAttendanceSettings(JSON.parse(savedAttendanceSettings));
      }
      
    } catch (err) {
      setError('Failed to load settings: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };
  
  const saveSettings = async (settingType) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      // In a real app, we'd save to the backend
      // For now, we'll just save to localStorage and simulate an API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      switch (settingType) {
        case 'general':
          localStorage.setItem('generalSettings', JSON.stringify(generalSettings));
          // Apply dark mode setting immediately
          if (generalSettings.darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
          } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
          }
          break;
        case 'attendance':
          localStorage.setItem('attendanceSettings', JSON.stringify(attendanceSettings));
          break;
        case 'profile':
          // Password validation
          if (profileSettings.newPassword) {
            if (!profileSettings.currentPassword) {
              setError('Current password is required');
              setLoading(false);
              return;
            }
            if (profileSettings.newPassword !== profileSettings.confirmPassword) {
              setError('New passwords do not match');
              setLoading(false);
              return;
            }
            if (profileSettings.newPassword.length < 8) {
              setError('Password must be at least 8 characters');
              setLoading(false);
              return;
            }
          }
          
          // In a real app, we'd update the user profile on the backend
          break;
        case 'api':
          localStorage.setItem('apiSettings', JSON.stringify(apiSettings));
          break;
        default:
          break;
      }
      
      setSuccess(`${settingType.charAt(0).toUpperCase() + settingType.slice(1)} settings saved successfully`);
    } catch (err) {
      setError('Failed to save settings: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
      
      // Clear success message after 3 seconds
      if (success) {
        setTimeout(() => setSuccess(null), 3000);
      }
    }
  };
  
  // Handle form changes
  const handleGeneralChange = (e) => {
    const { name, value, type, checked } = e.target;
    setGeneralSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleAttendanceChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('attendancePeriod.')) {
      const periodKey = name.split('.')[1]; // 'start' or 'end'
      setAttendanceSettings(prev => ({
        ...prev,
        attendancePeriod: {
          ...prev.attendancePeriod,
          [periodKey]: value
        }
      }));
    } else {
      setAttendanceSettings(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
      }));
    }
  };
  
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleApiChange = (e) => {
    const { name, value, type, checked } = e.target;
    setApiSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    }));
  };

  return (
    <div className="space-y-6">
      <div className={`flex justify-between items-center ${isVisible ? 'slide-in-top' : 'opacity-0'}`}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
      </div>
      
      {error && <AlertBanner type="error" message={error} />}
      {success && <AlertBanner type="success" message={success} />}
      
      <div className={`bg-white dark:bg-gray-800 shadow overflow-hidden rounded-lg ${isVisible ? 'slide-up stagger-1' : 'opacity-0'}`}>
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex overflow-x-auto">
            <button 
              className={`px-6 py-3 text-sm font-medium ${activeTab === 'general' 
                ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
              onClick={() => setActiveTab('general')}
            >
              General
            </button>
            <button 
              className={`px-6 py-3 text-sm font-medium ${activeTab === 'attendance' 
                ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
              onClick={() => setActiveTab('attendance')}
            >
              Attendance
            </button>
            <button 
              className={`px-6 py-3 text-sm font-medium ${activeTab === 'profile' 
                ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
              onClick={() => setActiveTab('profile')}
            >
              Profile
            </button>
            {user?.role === 'teacher' && (
              <button 
                className={`px-6 py-3 text-sm font-medium ${activeTab === 'api' 
                  ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                onClick={() => setActiveTab('api')}
              >
                API Settings
              </button>
            )}
          </nav>
        </div>
        
        <div className="p-6">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">General Settings</h2>
              
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <div className="flex items-center">
                    <input
                      id="notificationsEnabled"
                      name="notificationsEnabled"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-700 rounded"
                      checked={generalSettings.notificationsEnabled}
                      onChange={handleGeneralChange}
                    />
                    <label htmlFor="notificationsEnabled" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                      Enable notifications
                    </label>
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <div className="flex items-center">
                    <input
                      id="emailNotifications"
                      name="emailNotifications"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-700 rounded"
                      checked={generalSettings.emailNotifications}
                      onChange={handleGeneralChange}
                      disabled={!generalSettings.notificationsEnabled}
                    />
                    <label htmlFor="emailNotifications" className={`ml-2 block text-sm ${!generalSettings.notificationsEnabled ? 'text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-gray-300'}`}>
                      Send notifications to email
                    </label>
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <div className="flex items-center">
                    <input
                      id="autoExport"
                      name="autoExport"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-700 rounded"
                      checked={generalSettings.autoExport}
                      onChange={handleGeneralChange}
                    />
                    <label htmlFor="autoExport" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                      Auto-export attendance daily
                    </label>
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <div className="flex items-center">
                    <input
                      id="darkMode"
                      name="darkMode"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-700 rounded"
                      checked={generalSettings.darkMode}
                      onChange={handleGeneralChange}
                    />
                    <label htmlFor="darkMode" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                      Dark mode
                    </label>
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="language" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Language
                  </label>
                  <div className="mt-1">
                    <select
                      id="language"
                      name="language"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={generalSettings.language}
                      onChange={handleGeneralChange}
                    >
                      <option value="english">English</option>
                      <option value="hindi">Hindi</option>
                      <option value="spanish">Spanish</option>
                      <option value="french">French</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="pt-5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    onClick={() => saveSettings('general')}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Attendance Settings */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">Attendance Settings</h2>
              
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <label htmlFor="confidenceThreshold" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Face Recognition Confidence Threshold (%)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="confidenceThreshold"
                      id="confidenceThreshold"
                      min="10"
                      max="100"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={attendanceSettings.confidenceThreshold}
                      onChange={handleAttendanceChange}
                    />
                  </div>
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Minimum confidence level (10-100%) required for face recognition
                  </p>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="markAbsentAfter" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Mark Absent After (minutes)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="markAbsentAfter"
                      id="markAbsentAfter"
                      min="0"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={attendanceSettings.markAbsentAfter}
                      onChange={handleAttendanceChange}
                    />
                  </div>
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Minutes after scheduled start time to automatically mark as absent
                  </p>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="attendancePeriod.start" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Attendance Period Start
                  </label>
                  <div className="mt-1">
                    <input
                      type="time"
                      name="attendancePeriod.start"
                      id="attendancePeriod.start"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={attendanceSettings.attendancePeriod.start}
                      onChange={handleAttendanceChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="attendancePeriod.end" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Attendance Period End
                  </label>
                  <div className="mt-1">
                    <input
                      type="time"
                      name="attendancePeriod.end"
                      id="attendancePeriod.end"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={attendanceSettings.attendancePeriod.end}
                      onChange={handleAttendanceChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <div className="flex items-center">
                    <input
                      id="autoMarkAbsent"
                      name="autoMarkAbsent"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-700 rounded"
                      checked={attendanceSettings.autoMarkAbsent}
                      onChange={handleAttendanceChange}
                    />
                    <label htmlFor="autoMarkAbsent" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                      Auto-mark students as absent
                    </label>
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <div className="flex items-center">
                    <input
                      id="requirePhoto"
                      name="requirePhoto"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-700 rounded"
                      checked={attendanceSettings.requirePhoto}
                      onChange={handleAttendanceChange}
                    />
                    <label htmlFor="requirePhoto" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                      Require photo verification
                    </label>
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <div className="flex items-center">
                    <input
                      id="requireLocation"
                      name="requireLocation"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-700 rounded"
                      checked={attendanceSettings.requireLocation}
                      onChange={handleAttendanceChange}
                    />
                    <label htmlFor="requireLocation" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                      Require location verification
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="pt-5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    onClick={() => saveSettings('attendance')}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Profile Settings */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">Profile Settings</h2>
              
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Full Name
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={profileSettings.name}
                      onChange={handleProfileChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email Address
                  </label>
                  <div className="mt-1">
                    <input
                      type="email"
                      name="email"
                      id="email"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={profileSettings.email}
                      onChange={handleProfileChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Phone Number
                  </label>
                  <div className="mt-1">
                    <input
                      type="tel"
                      name="phone"
                      id="phone"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={profileSettings.phone}
                      onChange={handleProfileChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="institute" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Institute
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="institute"
                      id="institute"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={profileSettings.institute}
                      onChange={handleProfileChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-6">
                  <label htmlFor="department" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Department
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="department"
                      id="department"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={profileSettings.department}
                      onChange={handleProfileChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-6">
                  <h3 className="text-base font-medium text-gray-900 dark:text-gray-200 mb-2">Change Password</h3>
                  <div className="mt-1">
                    <input
                      type="password"
                      name="currentPassword"
                      id="currentPassword"
                      placeholder="Current Password"
                      className="mb-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={profileSettings.currentPassword}
                      onChange={handleProfileChange}
                    />
                    <input
                      type="password"
                      name="newPassword"
                      id="newPassword"
                      placeholder="New Password"
                      className="mb-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={profileSettings.newPassword}
                      onChange={handleProfileChange}
                    />
                    <input
                      type="password"
                      name="confirmPassword"
                      id="confirmPassword"
                      placeholder="Confirm New Password"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={profileSettings.confirmPassword}
                      onChange={handleProfileChange}
                    />
                  </div>
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Password must be at least 8 characters long
                  </p>
                </div>
              </div>
              
              <div className="pt-5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    onClick={() => saveSettings('profile')}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Update Profile'}
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* API Settings (admin only) */}
          {activeTab === 'api' && user?.role === 'teacher' && (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">API Settings</h2>
              
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-6">
                  <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    API Key
                  </label>
                  <div className="mt-1 flex">
                    <input
                      type="password"
                      name="apiKey"
                      id="apiKey"
                      className="flex-grow shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={apiSettings.apiKey}
                      onChange={handleApiChange}
                    />
                    <button
                      type="button"
                      className="ml-3 inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none"
                      onClick={() => alert('API key regeneration will be available in a future update.')}
                    >
                      Regenerate
                    </button>
                  </div>
                </div>
                
                <div className="sm:col-span-6">
                  <label htmlFor="endpoint" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    API Endpoint
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="endpoint"
                      id="endpoint"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={apiSettings.endpoint}
                      onChange={handleApiChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <label htmlFor="timeoutSeconds" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Request Timeout (seconds)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="timeoutSeconds"
                      id="timeoutSeconds"
                      min="1"
                      max="120"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-md"
                      value={apiSettings.timeoutSeconds}
                      onChange={handleApiChange}
                    />
                  </div>
                </div>
                
                <div className="sm:col-span-3">
                  <div className="flex items-center h-full pt-5">
                    <input
                      id="enableLogging"
                      name="enableLogging"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-700 rounded"
                      checked={apiSettings.enableLogging}
                      onChange={handleApiChange}
                    />
                    <label htmlFor="enableLogging" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                      Enable detailed API logging
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="pt-5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    onClick={() => saveSettings('api')}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save API Settings'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;