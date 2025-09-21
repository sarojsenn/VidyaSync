import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import AlertBanner from '../components/common/AlertBanner';

const SettingsPage = () => {
  const { user, updateProfile, logout } = useAuth();
  const [isVisible, setIsVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);
  
  // Form state
  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    rollNumber: user?.rollNumber || '',
    phone: user?.phone || '',
    department: user?.department || '',
    semester: user?.semester || '',
    profilePicture: user?.profilePicture || '',
  });

  // Account settings
  const [accountSettings, setAccountSettings] = useState({
    emailNotifications: true,
    twoFactorAuth: false,
    darkMode: document.documentElement.classList.contains('dark'),
    language: 'English'
  });

  // Security settings
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    // Trigger animations after component mounts
    setTimeout(() => setIsVisible(true), 100);
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile(prevProfile => ({
      ...prevProfile,
      [name]: value
    }));
  };

  const handleAccountSettingChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAccountSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      // In a real app, this would call an API to update user profile
      // updateProfile(profile);
      
      setAlertMessage({
        type: 'success',
        text: 'Profile updated successfully'
      });
    } catch (error) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to update profile: ' + (error.message || 'Unknown error')
      });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Validate password
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setAlertMessage({
        type: 'error',
        text: 'New passwords do not match'
      });
      return;
    }
    
    if (passwordData.newPassword.length < 8) {
      setAlertMessage({
        type: 'error',
        text: 'Password must be at least 8 characters long'
      });
      return;
    }
    
    try {
      // In a real app, this would call an API to change password
      
      setAlertMessage({
        type: 'success',
        text: 'Password changed successfully'
      });
      
      // Clear password fields
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to change password: ' + (error.message || 'Unknown error')
      });
    }
  };

  const handleAccountSettingsSubmit = async (e) => {
    e.preventDefault();
    try {
      // In a real app, this would call an API to update account settings
      
      // Handle dark mode toggle
      if (accountSettings.darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      
      setAlertMessage({
        type: 'success',
        text: 'Account settings updated successfully'
      });
    } catch (error) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to update account settings: ' + (error.message || 'Unknown error')
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className={`mb-6 ${isVisible ? 'slide-in-top' : 'opacity-0'}`}>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Account Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your account preferences and profile information</p>
      </div>
      
      {alertMessage && (
        <AlertBanner 
          type={alertMessage.type} 
          message={alertMessage.text} 
          onClose={() => setAlertMessage(null)}
          className="mb-6"
        />
      )}
      
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left column - Profile settings */}
        <div className="lg:w-2/3">
          <div className="card p-6 mb-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Profile Information</h2>
            
            <form onSubmit={handleProfileSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    First Name
                  </label>
                  <input 
                    type="text" 
                    id="firstName" 
                    name="firstName"
                    value={profile.firstName}
                    onChange={handleProfileChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Last Name
                  </label>
                  <input 
                    type="text" 
                    id="lastName" 
                    name="lastName"
                    value={profile.lastName}
                    onChange={handleProfileChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email
                  </label>
                  <input 
                    type="email" 
                    id="email" 
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    disabled
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Contact admin to change your email address
                  </p>
                </div>
                
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  <input 
                    type="tel" 
                    id="phone" 
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                
                <div>
                  <label htmlFor="rollNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Roll Number
                  </label>
                  <input 
                    type="text" 
                    id="rollNumber" 
                    name="rollNumber"
                    value={profile.rollNumber}
                    onChange={handleProfileChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    disabled
                  />
                </div>
                
                <div>
                  <label htmlFor="department" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Department
                  </label>
                  <input 
                    type="text" 
                    id="department" 
                    name="department"
                    value={profile.department}
                    onChange={handleProfileChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    disabled
                  />
                </div>
                
                <div>
                  <label htmlFor="semester" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Current Semester
                  </label>
                  <select 
                    id="semester" 
                    name="semester"
                    value={profile.semester}
                    onChange={handleProfileChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                    <option value="3">Semester 3</option>
                    <option value="4">Semester 4</option>
                    <option value="5">Semester 5</option>
                    <option value="6">Semester 6</option>
                    <option value="7">Semester 7</option>
                    <option value="8">Semester 8</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
          
          <div className="card p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Change Password</h2>
            
            <form onSubmit={handlePasswordSubmit}>
              <div className="space-y-4 mb-6">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Current Password
                  </label>
                  <input 
                    type="password" 
                    id="currentPassword" 
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    New Password
                  </label>
                  <input 
                    type="password" 
                    id="newPassword" 
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    minLength="8"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Confirm New Password
                  </label>
                  <input 
                    type="password" 
                    id="confirmPassword" 
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    minLength="8"
                    required
                  />
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  Change Password
                </button>
              </div>
            </form>
          </div>
        </div>
        
        {/* Right column - Account settings & profile picture */}
        <div className="lg:w-1/3">
          <div className="card p-6 mb-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Profile Picture</h2>
            
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden mb-4">
                {profile.profilePicture ? (
                  <img
                    src={profile.profilePicture}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>
              
              <button
                type="button"
                className="mb-2 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700"
                onClick={() => {
                  // In a real app, this would open a file upload dialog
                  setAlertMessage({
                    type: 'info',
                    text: 'Profile picture upload will be available soon'
                  });
                }}
              >
                Upload new image
              </button>
              
              <button
                type="button"
                className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                onClick={() => {
                  setProfile(prev => ({
                    ...prev,
                    profilePicture: ''
                  }));
                }}
              >
                Remove picture
              </button>
            </div>
          </div>
          
          <div className="card p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Account Settings</h2>
            
            <form onSubmit={handleAccountSettingsSubmit}>
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <label htmlFor="emailNotifications" className="text-sm text-gray-700 dark:text-gray-300">
                    Email Notifications
                  </label>
                  <div className="relative inline-block w-10 mr-2 align-middle">
                    <input 
                      type="checkbox" 
                      id="emailNotifications" 
                      name="emailNotifications"
                      checked={accountSettings.emailNotifications}
                      onChange={handleAccountSettingChange}
                      className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer focus:outline-none transition-transform duration-200 ease-in"
                    />
                    <label 
                      htmlFor="emailNotifications" 
                      className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 dark:bg-gray-600 cursor-pointer"
                    ></label>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <label htmlFor="twoFactorAuth" className="text-sm text-gray-700 dark:text-gray-300">
                    Two-Factor Authentication
                  </label>
                  <div className="relative inline-block w-10 mr-2 align-middle">
                    <input 
                      type="checkbox" 
                      id="twoFactorAuth" 
                      name="twoFactorAuth"
                      checked={accountSettings.twoFactorAuth}
                      onChange={handleAccountSettingChange}
                      className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer focus:outline-none transition-transform duration-200 ease-in"
                    />
                    <label 
                      htmlFor="twoFactorAuth" 
                      className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 dark:bg-gray-600 cursor-pointer"
                    ></label>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <label htmlFor="darkMode" className="text-sm text-gray-700 dark:text-gray-300">
                    Dark Mode
                  </label>
                  <div className="relative inline-block w-10 mr-2 align-middle">
                    <input 
                      type="checkbox" 
                      id="darkMode" 
                      name="darkMode"
                      checked={accountSettings.darkMode}
                      onChange={handleAccountSettingChange}
                      className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer focus:outline-none transition-transform duration-200 ease-in"
                    />
                    <label 
                      htmlFor="darkMode" 
                      className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 dark:bg-gray-600 cursor-pointer"
                    ></label>
                  </div>
                </div>
                
                <div>
                  <label htmlFor="language" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Language
                  </label>
                  <select 
                    id="language" 
                    name="language"
                    value={accountSettings.language}
                    onChange={handleAccountSettingChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Bengali">Bengali</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  Save Settings
                </button>
              </div>
            </form>
            
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                className="w-full inline-flex justify-center py-2 px-4 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:bg-transparent dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20"
                onClick={() => {
                  if (confirm('Are you sure you want to log out?')) {
                    logout();
                  }
                }}
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Custom CSS for toggle switches */}
      <style jsx>{`
        .toggle-checkbox:checked {
          transform: translateX(100%);
          border-color: #8B5CF6;
        }
        .toggle-checkbox:checked + .toggle-label {
          background-color: #8B5CF6;
        }
        .card {
          @apply bg-white dark:bg-gray-800 shadow rounded-lg transition-all duration-300;
        }
        .hover-lift:hover {
          @apply transform -translate-y-1 shadow-lg;
        }
        .slide-in-top {
          animation: slide-in-top 0.5s cubic-bezier(0.250, 0.460, 0.450, 0.940) both;
        }
        @keyframes slide-in-top {
          0% {
            transform: translateY(-20px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default SettingsPage;