import { useAuth } from '../../hooks/useAuth.jsx'
import { useLocation, Link } from 'react-router-dom'

const Sidebar = () => {
  const { user } = useAuth()
  const location = useLocation()

  const teacherMenuItems = [
    { name: 'Dashboard', icon: 'home', href: '/teacher' },
    { name: 'Attendance', icon: 'users', href: '/teacher/attendance' },
    { name: 'Students', icon: 'academic-cap', href: '/teacher/students' },
    { name: 'Reports', icon: 'chart-bar', href: '/teacher/reports' },
    { name: 'Settings', icon: 'cog', href: '/teacher/settings' }
  ]

  const studentMenuItems = [
    { name: 'Dashboard', icon: 'home', href: '/student' },
    { name: 'My Attendance', icon: 'calendar', href: '/student/attendance' },
    { name: 'Schemes', icon: 'gift', href: '/student/schemes' },
    { name: 'Settings', icon: 'cog', href: '/student/settings' }
  ]

  const menuItems = user?.role === 'teacher' ? teacherMenuItems : studentMenuItems

  const getIcon = (iconName) => {
    const icons = {
      home: (
        <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
      ),
      users: (
        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
      ),
      'academic-cap': (
        <path d="M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      ),
      'chart-bar': (
        <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
      ),
      calendar: (
        <path d="M8 7V3a1 1 0 012 0v4h2V3a1 1 0 112 0v4h2a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2h2zM6 11v6h12v-6H6z" />
      ),
      gift: (
        <path d="M5 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v6h-4.586l1.293-1.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L13.414 13H18v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4h4.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L10.586 11H6V5z" />
      ),
      user: (
        <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
      ),
      cog: (
        <path d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" />
      )
    }
    return icons[iconName] || icons.home
  }

  return (
    <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:top-16">
      <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-2xl transition-colors duration-200 ${
                    isActive 
                      ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" 
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <svg
                    className={`mr-3 flex-shrink-0 h-6 w-6 ${isActive ? "text-purple-500 dark:text-purple-400" : ""}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    {getIcon(item.icon)}
                  </svg>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  )
}

export default Sidebar