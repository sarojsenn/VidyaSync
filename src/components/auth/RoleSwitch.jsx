const RoleSwitch = ({ userRole, setUserRole }) => {
  return (
    <div className="mb-6">
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Sign in as:</p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setUserRole('student')}
          className={`p-3 rounded-2xl border-2 transition-all ${
            userRole === 'student'
              ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
              : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
            </svg>
            <span className="font-medium">Student</span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setUserRole('teacher')}
          className={`p-3 rounded-2xl border-2 transition-all ${
            userRole === 'teacher'
              ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
              : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
            </svg>
            <span className="font-medium">Teacher</span>
          </div>
        </button>
      </div>
    </div>
  )
}

export default RoleSwitch