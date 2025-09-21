#!/bin/bash

echo "Installing Face Recognition System Dependencies..."
echo

echo "Checking Python installation..."
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.7+ from your package manager"
    exit 1
fi

echo "Python found. Installing packages..."
echo

echo "Installing cmake (required for dlib)..."
pip3 install cmake

echo "Installing numpy..."
pip3 install numpy

echo "Installing opencv-python..."
pip3 install opencv-python

echo "Installing pillow..."
pip3 install pillow

echo "Installing dlib (this may take a while)..."
pip3 install dlib

echo "Installing face-recognition..."
pip3 install face-recognition

echo
echo "Installation complete!"
echo
echo "To start using the system:"
echo "1. Run: python3 train_faces.py (to add people to database)"
echo "2. Run: python3 main.py (to start face recognition)"
echo