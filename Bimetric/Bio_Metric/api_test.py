#!/usr/bin/env python3
"""
Flask API Test Script
Tests the Flask API for the OpenCV Face Recognition System
"""

import os
import sys
import requests
import json
import time

def test_flask_api():
    """
    Test the Flask API for the OpenCV Face Recognition System
    """
    print("=" * 50)
    print("Flask API Test")
    print("=" * 50)
    
    base_url = "http://127.0.0.1:5001"
    
    print("\nTesting API endpoints...")
    
    # Check if server is running
    try:
        response = requests.get(f"{base_url}/api/status")
        if response.status_code == 200:
            data = response.json()
            print(f"✓ API server running: {data}")
        else:
            print(f"✗ API server responded with status code {response.status_code}")
            print("  Is the Flask API server running?")
            print("  Run 'python flask_api.py' to start the server")
            return
    except requests.exceptions.ConnectionError:
        print("✗ Could not connect to Flask API server")
        print("  Is the Flask API server running?")
        print("  Run 'python flask_api.py' to start the server")
        return
    
    # Test the launch-opencv endpoint
    try:
        print("\nTesting launch-opencv endpoint...")
        response = requests.post(f"{base_url}/api/launch-opencv")
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Launch OpenCV response: {data}")
            
            # Wait a bit for the process to start
            time.sleep(2)
            
            # Check process status
            response = requests.get(f"{base_url}/api/opencv-status")
            if response.status_code == 200:
                data = response.json()
                print(f"✓ OpenCV status: {data}")
                
                if data.get('running', False):
                    print("  OpenCV process is running")
                    
                    # Check detected students
                    time.sleep(5)  # Wait a bit for recognition
                    response = requests.get(f"{base_url}/api/detected-students")
                    if response.status_code == 200:
                        data = response.json()
                        print(f"✓ Detected students: {data}")
                    else:
                        print(f"✗ Failed to get detected students: {response.status_code}")
                        
                    # Stop the OpenCV process
                    response = requests.post(f"{base_url}/api/stop-opencv")
                    if response.status_code == 200:
                        data = response.json()
                        print(f"✓ Stopped OpenCV: {data}")
                    else:
                        print(f"✗ Failed to stop OpenCV: {response.status_code}")
                else:
                    print("  OpenCV process is not running")
            else:
                print(f"✗ Failed to get OpenCV status: {response.status_code}")
        else:
            print(f"✗ Failed to launch OpenCV: {response.status_code}")
    except Exception as e:
        print(f"✗ Error testing launch-opencv: {str(e)}")
    
    print("\n" + "=" * 50)
    print("Flask API Test Complete")
    print("=" * 50)
    
if __name__ == "__main__":
    test_flask_api()