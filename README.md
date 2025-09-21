# VidyaSync - School Attendance App

A modern, responsive React application for managing school attendance with facial recognition technology. VidyaSync uses OpenCV for facial recognition and provides separate portals for teachers and students, making attendance management efficient and reliable.

## Features

- **Dual Role System**: Teacher and Student portals
- **Biometric Attendance**: Facial recognition for attendance marking using OpenCV
- **Dark/Light Mode**: Toggle between themes
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Data Visualization**: Charts and graphs for attendance analytics
- **Export Functionality**: Download attendance data in CSV/Excel format
- **West Bengal Scholarship Information**: Access to various state scholarship schemes
- **Real-time Attendance Tracking**: Live updates during attendance sessions

## Component Structure

### Auth Components
- `AuthForm`: Handles login/signup with validation
- `RoleSwitch`: Toggle between Student and Teacher roles
- `SocialLogin`: Social media authentication options

### Common Components
- `Layout`: Main app layout with sidebar and header
- `Navbar`: Top navigation bar
- `Sidebar`: Side navigation menu
- `ThemeToggle`: Dark/light mode switch
- `SectionSelector`: Class/section selection dropdown
- `CameraModal`: Camera interface for facial recognition
- `PeopleList`: List of registered people
- `AttendanceTable`: Data table with pagination and sorting
- `ChartCard`: Reusable chart container
- `ExportButton`: Data export functionality
- `AlertBanner`: Notification banners

### Teacher Components
- `Dashboard`: Teacher overview with stats and charts
- `BiometricManager`: Facial recognition management
- `AdminActions`: User management tools

### Student Components
- `Dashboard`: Student attendance overview
- `SchemesList`: Government scheme eligibility

### Modals
- `ConfirmationModal`: Confirm destructive actions
- `UnknownFaceModal`: Handle unrecognized faces
- `ProfileModal`: Edit user profiles

## API Hooks

### Required Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

#### Attendance
- `GET /api/attendance/:sectionId` - Get attendance by section
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/export` - Export attendance data

#### Facial Recognition
- `POST /api/faces/register` - Register new face
- `POST /api/faces/recognize` - Recognize face
- `GET /api/faces/unknown` - Get unknown faces
- `DELETE /api/faces/:id` - Remove registered face

#### User Management
- `GET /api/users/:role` - Get users by role
- `POST /api/users/bulk-import` - Bulk import users
- `PUT /api/users/:id` - Update user profile

## Setup Instructions

1. Install dependencies: `npm install`
2. Start development server: `npm run dev`
3. Build for production: `npm run build`

## Technology Stack

- React 18
- Vite
- Tailwind CSS
- React Router
- Chart.js (for data visualization)
- Face-api.js (for facial recognition)

## Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── AuthForm.jsx
│   │   ├── RoleSwitch.jsx
│   │   └── SocialLogin.jsx
│   ├── common/
│   │   ├── Layout.jsx
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── ThemeToggle.jsx
│   │   ├── SectionSelector.jsx
│   │   ├── AttendanceTable.jsx
│   │   └── AlertBanner.jsx
│   ├── teacher/
│   │   ├── Dashboard.jsx
│   │   ├── BiometricManager.jsx
│   │   └── AdminActions.jsx
│   ├── student/
│   │   ├── Dashboard.jsx
│   │   └── SchemesList.jsx
│   └── modals/
│       ├── ConfirmationModal.jsx
│       ├── UnknownFaceModal.jsx
│       └── ProfileModal.jsx
├── pages/
│   ├── Auth.jsx
│   ├── TeacherDashboard.jsx
│   ├── StudentDashboard.jsx
│   └── NotFound.jsx
├── hooks/
│   ├── useTheme.js
│   ├── useAuth.js
│   └── useApi.js
├── utils/
│   ├── validators.js
│   └── constants.js
├── styles/
│   └── index.css
├── App.jsx
└── main.jsx
```

## Getting Started

1. Clone the repository
2. Install dependencies with `npm install`
3. Start the development server with `npm run dev`
4. Open your browser to `http://localhost:5173`

## Development

- The app uses mock data for demonstration purposes
- Replace API calls in hooks with actual backend endpoints
- Facial recognition features require integration with face-api.js
- Government schemes data is stored in constants for demo purposes

## Features Overview

### Authentication
- Role-based login (Teacher/Student)
- Form validation with real-time feedback
- Social login integration ready
- Protected routes based on user role

### Teacher Dashboard
- Attendance overview with statistics
- Quick actions for common tasks
- Sortable and paginated attendance tables
- Section-based filtering

### Student Dashboard
- Personal attendance tracking
- Government scheme eligibility based on attendance
- Recent attendance history
- Alert notifications for low attendance

### Theme System
- Dark/Light mode toggle
- Persistent theme preference
- Smooth transitions between themes
- Responsive design for all screen sizes
## Facial Recognition System

The facial recognition system uses OpenCV Python implementation in the `Bimetric` directory:

- Train face data with `train_faces.py`
- Process attendance with `attendance_tracker.py`
- Read attendance from Excel with `add_historical_data.py`

## License

MIT License

## Contributors

- Original implementation by Team VidyaSync
- Biometric system contributions by OpenCV community

For more information, please contact the project maintainers.
