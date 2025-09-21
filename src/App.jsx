import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './hooks/useTheme.jsx'
import Layout from './components/common/Layout'
import Auth from './pages/Auth'
import TeacherDashboard from './pages/TeacherDashboard'
import StudentDashboard from './pages/StudentDashboard'
import NotFound from './pages/NotFound'
import LandingPage from './pages/LandingPage'
import AttendanceReports from './pages/AttendanceReports'
import AttendancePage from './pages/AttendancePage'
import StudentsPage from './pages/StudentsPage'
import Settings from './pages/Settings'
import StudentAttendancePage from './pages/StudentAttendancePage'
import SchemesPage from './pages/SchemesPage'
import SettingsPage from './pages/SettingsPage'
import { useAuth, AuthProvider } from './hooks/useAuth.jsx'
import './styles/index.css'

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />
  }

  return children
}

// App Content Component
const AppContent = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={user ? <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace /> : <Auth />} />
      
      <Route path="/teacher" element={
        <ProtectedRoute requiredRole="teacher">
          <Layout>
            <TeacherDashboard />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/teacher/attendance" element={
        <ProtectedRoute requiredRole="teacher">
          <Layout>
            <AttendancePage />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/teacher/students" element={
        <ProtectedRoute requiredRole="teacher">
          <Layout>
            <StudentsPage />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/teacher/reports" element={
        <ProtectedRoute requiredRole="teacher">
          <Layout>
            <AttendanceReports />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/teacher/settings" element={
        <ProtectedRoute requiredRole="teacher">
          <Layout>
            <Settings />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/student" element={
        <ProtectedRoute requiredRole="student">
          <Layout>
            <StudentDashboard />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/student/attendance" element={
        <ProtectedRoute requiredRole="student">
          <Layout>
            <StudentAttendancePage />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/student/schemes" element={
        <ProtectedRoute requiredRole="student">
          <Layout>
            <SchemesPage />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/student/settings" element={
        <ProtectedRoute requiredRole="student">
          <Layout>
            <SettingsPage />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen w-full bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
            <AppContent />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
