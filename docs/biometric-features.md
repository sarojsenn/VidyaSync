# VidyaSync Biometric Features Guide

## Overview
VidyaSync includes facial recognition-based attendance tracking features, allowing teachers to efficiently manage student attendance without manual entry.

## Setup Instructions

### Requirements
- Python 3.7 or higher
- Flask and Flask-CORS
- OpenCV (for facial recognition)
- Optional: face_recognition library (provides enhanced recognition capabilities)

### Starting the Biometric API Server

1. Navigate to the Bimetric folder in your VidyaSync installation
2. Double-click on `start_biometric_api.bat` (Windows) or run `python flask_api.py` (Linux/Mac)
3. Wait for the server to start - you should see "Starting Flask API server on port 5001"
4. Keep this terminal window open while using the biometric features

> **Note**: If you see a message about face_recognition module not being found, the system will use a fallback mode with reduced functionality.

## Using Biometric Features

### Taking Attendance
1. Log in as a teacher
2. Go to the Dashboard
3. Click on "Take Attendance" 
4. Wait for the camera window to open
5. Direct students to look at the camera one by one
6. The system will automatically recognize registered students
7. Click "Stop" when finished
8. View and save the attendance report

### Adding New Students
1. Log in as a teacher
2. Go to the Dashboard
3. Click "Add Student"
4. Enter the student's name
5. Follow the prompts to capture the student's face
6. Capture multiple angles for better recognition

### Removing Students
1. Log in as a teacher
2. Go to the Dashboard
3. Click "Remove Student"
4. Select the student to remove
5. Confirm the removal

### Viewing Attendance Reports
1. Log in as a teacher
2. Go to the Dashboard
3. Click "View Reports"
4. Select the desired date range
5. Export to Excel or PDF if needed

## Troubleshooting

### API Not Starting
- Ensure Python is installed and in your PATH
- Check if required packages are installed by running `pip install flask flask-cors pandas xlsxwriter`
- Verify port 5001 is not in use by another application

### Recognition Issues
- Ensure adequate lighting for the camera
- Have students look directly at the camera
- Add additional face samples for students who are frequently not recognized
- Consider installing the optional face_recognition library for improved accuracy:
  ```
  pip install dlib
  pip install face_recognition
  ```

### Application Can't Connect to API
- Ensure the Flask API is running (terminal window shows "Running on http://127.0.0.1:5001")
- Check if any firewall or antivirus software is blocking the connection
- Verify the API_URL in the application is set to http://localhost:5001/api

## Additional Information
For more detailed information or to report issues, please contact the VidyaSync support team or submit an issue on the project repository.