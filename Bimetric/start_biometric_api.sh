#!/bin/bash

echo "Starting VidyaSync Biometric API..."
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Python not found. Please install Python 3.x and try again."
    echo "Press enter to exit..."
    read
    exit 1
fi

# Check if requirements are installed
echo "Checking for required packages..."
python3 -c "import flask" &> /dev/null
if [ $? -ne 0 ]; then
    echo "Installing Flask and other requirements..."
    pip3 install flask flask-cors pandas xlsxwriter
fi

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Start the Flask API server
echo "Starting Flask API server..."
gnome-terminal -- python3 flask_api.py 2>/dev/null || \
xterm -e "python3 flask_api.py" 2>/dev/null || \
open -a Terminal.app python3 flask_api.py 2>/dev/null || \
python3 flask_api.py &

echo ""
echo "Flask API server launched! You can now use the biometric features in VidyaSync."
echo "The server is running at: http://localhost:5001"
echo ""
echo "Press enter to exit this launcher (the API server will continue running)..."
read