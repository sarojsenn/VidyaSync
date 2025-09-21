@echo off
echo Installing Face Recognition System Dependencies...
echo.

echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.7+ from https://python.org
    pause
    exit /b 1
)

echo Python found. Installing packages...
echo.

echo Installing cmake (required for dlib)...
pip install cmake

echo Installing numpy...
pip install numpy

echo Installing opencv-python...
pip install opencv-python

echo Installing pillow...
pip install pillow

echo Installing dlib (this may take a while)...
pip install dlib

echo Installing face-recognition...
pip install face-recognition

echo.
echo Installation complete!
echo.
echo To start using the system:
echo 1. Run: python train_faces.py (to add people to database)
echo 2. Run: python main.py (to start face recognition)
echo.
pause