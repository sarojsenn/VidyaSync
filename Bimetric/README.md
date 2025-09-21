# VidyaSync Biometric API

This directory contains the biometric API server for facial recognition attendance in VidyaSync.

## Getting Started

To use the biometric attendance features, you'll need to start the Flask API server that interfaces with the OpenCV-based facial recognition system.

### Prerequisites

- Python 3.6+ installed
- Required Python packages: Flask, flask-cors, pandas, opencv-python, xlsxwriter

### Starting the API Server

#### Windows:
1. Double-click the `start_biometric_api.bat` file
   - This will open a terminal window and start the Flask API server
   - The server will run on http://localhost:5001

#### Linux/Mac:
1. Open a terminal in this directory
2. Make the script executable: `chmod +x start_biometric_api.sh`
3. Run the script: `./start_biometric_api.sh`
   - This will start the Flask API server
   - The server will run on http://localhost:5001

### Manual Start:
1. Open a terminal/command prompt in this directory
2. Install required packages: `pip install flask flask-cors pandas xlsxwriter opencv-python`
3. Run the server: `python flask_api.py`
   - The server will run on http://localhost:5001

## Testing the API

To ensure that the API is working correctly, open a web browser and navigate to:
http://localhost:5001/api/biometric/status

You should see a response like:
```json
{
  "success": true,
  "message": "Biometric API is running",
  "version": "1.0.0",
  "time": "2023-xx-xx xx:xx:xx"
}
```

## Creating Sample Data

To create sample data for testing the biometric system:

1. Open a terminal/command prompt in this directory
2. Run: `python create_sample_data.py`

This will create:
- Sample registered students in the Bio_Metric/people directory
- Sample attendance records for testing the attendance view and export features

## Troubleshooting

If you encounter issues:

1. Ensure Python is installed and in your PATH
2. Check that all required Python packages are installed
3. Verify that port 5001 is not being used by another application
4. Check the terminal window where the server is running for error messages

## API Endpoints

- `GET /api/biometric/status` - Check if API is running
- `POST /api/biometric/launch-opencv` - Launch OpenCV for attendance
- `POST /api/biometric/stop-opencv` - Stop OpenCV attendance session
- `GET /api/biometric/detected-students` - Get list of detected students
- `POST /api/biometric/add-student-terminal` - Launch terminal for student registration
- `GET /api/biometric/students` - Get list of registered students
- `DELETE /api/biometric/remove-student/{name}` - Remove a student
- `GET /api/biometric/stats` - Get attendance statistics
- `GET /api/biometric/view-attendance` - View attendance data
- `POST /api/biometric/export-data` - Export attendance data (xlsx/csv)