@echo off
echo ===============================================
echo VidyaSync Biometric Attendance System
echo ===============================================
echo.
cd "C:\Users\KIIT\OneDrive\Desktop\VidyaSync\Bimetric\Bio_Metric"
echo Starting facial recognition. Please look at the camera...
echo.
python "C:\Users\KIIT\OneDrive\Desktop\VidyaSync\Bimetric\Bio_Metric\opencv_face_recognition.py" 3
if %errorlevel% neq 0 echo ERROR: Face recognition failed with code %errorlevel%
echo.
echo Press any key to close this window...
pause > nul
