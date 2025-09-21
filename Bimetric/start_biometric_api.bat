@echo off
echo Starting VidyaSync Biometric API...
echo.

REM Check if Python is installed
where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Python not found. Please install Python 3.x and try again.
    pause
    exit /b 1
)

REM Check if requirements are installed
echo Checking for required packages...
python -c "import flask" >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Installing Flask and other requirements...
    pip install flask flask-cors pandas xlsxwriter
)

REM Start the Flask API server
echo Starting Flask API server...
cd "%~dp0"
start cmd /k python flask_api.py

echo.
echo Flask API server launched! You can now use the biometric features in VidyaSync.
echo The server is running at: http://localhost:5001
echo.
echo Press any key to exit this launcher (the API server will continue running)...
pause >nul