import os
import sys
import time
import json
import subprocess
from datetime import datetime
import pandas as pd
import io
from flask import Flask, jsonify, request, send_file
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Paths
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
data_dir = current_dir
sys.path.append(os.path.join(current_dir, 'Bio_Metric'))

# Import face recognition related modules
try:
    from Bio_Metric.face_recognizer import FaceRecognizer
    from Bio_Metric.face_detector import FaceDetector
    from Bio_Metric.attendance_tracker import AttendanceTracker
    
    # Initialize components
    face_detector = FaceDetector()
    face_recognizer = FaceRecognizer()
    attendance_tracker = AttendanceTracker()
except ImportError as e:
    print(f"Warning: Could not import face recognition modules: {e}")
    print("Using fallback modules instead.")
    
    # Define fallback simple face recognizer
    class SimpleOpenCVFaceRecognizer:
        def __init__(self):
            self.people_dir = os.path.join(data_dir, 'Bio_Metric', 'people')
            os.makedirs(self.people_dir, exist_ok=True)
            
        def recognize(self, frame):
            # Simulate recognition with mock data
            return None, 0
            
        def add_person(self, name, images):
            person_dir = os.path.join(self.people_dir, name)
            os.makedirs(person_dir, exist_ok=True)
            return True
            
        def remove_person(self, name):
            person_dir = os.path.join(self.people_dir, name)
            if os.path.exists(person_dir):
                import shutil
                shutil.rmtree(person_dir)
                return True
            return False
            
        def get_registered_people(self):
            if not os.path.exists(self.people_dir):
                return []
            
            people = []
            for person_name in os.listdir(self.people_dir):
                if os.path.isdir(os.path.join(self.people_dir, person_name)):
                    people.append({"name": person_name, "id": len(people) + 1})
            return people
    
    face_recognizer = SimpleOpenCVFaceRecognizer()
    attendance_tracker = None

# Store process IDs
opencv_process = None
detected_students = []

# API endpoints
@app.route('/api/biometric/status', methods=['GET'])
def get_status():
    """Check if the API is running"""
    return jsonify({
        "success": True,
        "message": "Biometric API is running",
        "version": "1.0.0",
        "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })

@app.route('/api/biometric/launch-opencv', methods=['POST'])
def launch_opencv():
    """Launch the OpenCV face recognition script"""
    global opencv_process
    try:
        # If already running, return success
        if opencv_process:
            return jsonify({
                "success": True,
                "message": "OpenCV process is already running"
            })
            
        # Path to the OpenCV script
        opencv_script = os.path.join(current_dir, 'Bio_Metric', 'opencv_face_recognition.py')
        
        # Launch the OpenCV script
        if sys.platform == 'win32':
            # Windows command using start cmd
            cmd = f'start cmd /K "python "{opencv_script}" --attendance"'
            subprocess.Popen(cmd, shell=True)
        else:
            # Linux/Mac command
            terminal_cmd = f"gnome-terminal --" if os.path.exists("/usr/bin/gnome-terminal") else "x-terminal-emulator -e"
            cmd = f'{terminal_cmd} python "{opencv_script}" --attendance'
            subprocess.Popen(cmd, shell=True)
        
        # Clear detected students
        global detected_students
        detected_students = []
        
        return jsonify({
            "success": True,
            "message": "OpenCV face recognition launched successfully"
        })
    except Exception as e:
        print(f"Error launching OpenCV: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Error launching OpenCV: {str(e)}"
        }), 500

@app.route('/api/biometric/stop-opencv', methods=['POST'])
def stop_opencv():
    """Stop the OpenCV face recognition process"""
    global opencv_process
    try:
        # If not running, just return success
        if not opencv_process:
            # Read attendance records from file
            try:
                attendance_file = os.path.join(data_dir, "attendance_records.json")
                students = []
                
                if os.path.exists(attendance_file):
                    with open(attendance_file, 'r') as f:
                        records = json.load(f)
                    
                    if records and len(records) > 0:
                        latest_record = records[-1]
                        students = latest_record.get('students', [])
                
                return jsonify({
                    "success": True,
                    "message": "No active OpenCV process to stop",
                    "students": students
                })
            except Exception as e:
                print(f"Error reading attendance records: {str(e)}")
                return jsonify({
                    "success": True,
                    "message": "No active OpenCV process to stop",
                    "students": []
                })
        
        # Kill the process
        opencv_process.terminate()
        opencv_process = None
        
        # Read attendance records from file
        try:
            attendance_file = os.path.join(data_dir, "attendance_records.json")
            students = []
            
            if os.path.exists(attendance_file):
                with open(attendance_file, 'r') as f:
                    records = json.load(f)
                
                if records and len(records) > 0:
                    latest_record = records[-1]
                    students = latest_record.get('students', [])
            
            return jsonify({
                "success": True,
                "message": "OpenCV face recognition stopped successfully",
                "students": students
            })
        except Exception as e:
            print(f"Error reading attendance records: {str(e)}")
            return jsonify({
                "success": True,
                "message": "OpenCV face recognition stopped but couldn't read attendance records",
                "students": []
            })
    except Exception as e:
        print(f"Error stopping OpenCV: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Error stopping OpenCV: {str(e)}"
        }), 500

@app.route('/api/biometric/detected-students', methods=['GET'])
def get_detected_students():
    """Get list of detected students from the current session"""
    try:
        # Read from attendance records file
        attendance_file = os.path.join(data_dir, "attendance_records.json")
        students = []
        
        if os.path.exists(attendance_file):
            try:
                with open(attendance_file, 'r') as f:
                    records = json.load(f)
                
                if records and len(records) > 0:
                    latest_record = records[-1]
                    students = latest_record.get('students', [])
            except Exception as e:
                print(f"Error reading attendance records: {str(e)}")
        
        return jsonify({
            "success": True,
            "students": students
        })
    except Exception as e:
        print(f"Error getting detected students: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Error getting detected students: {str(e)}",
            "students": []
        }), 500

@app.route('/api/biometric/sample-progress/<name>', methods=['GET'])
def get_sample_progress(name):
    """Get the sample collection progress for a student"""
    try:
        # Path to the sample progress file
        progress_file = os.path.join(data_dir, 'Bio_Metric', 'sample_progress.json')
        
        # Default response
        response = {
            "success": True,
            "name": name,
            "progress": 0,
            "total_required": 25,
            "is_complete": False
        }
        
        # Check if progress file exists
        if os.path.exists(progress_file):
            try:
                with open(progress_file, 'r') as f:
                    progress_data = json.load(f)
                
                # Get progress for the specific student
                if name in progress_data:
                    student_progress = progress_data[name]
                    response["progress"] = student_progress.get("samples", 0)
                    response["is_complete"] = student_progress.get("is_complete", False)
            except Exception as e:
                print(f"Error reading sample progress file: {e}")
        
        return jsonify(response)
    except Exception as e:
        print(f"Error getting sample progress: {e}")
        return jsonify({
            "success": False,
            "message": f"Error: {str(e)}",
            "progress": 0
        }), 500

@app.route('/api/biometric/add-student-terminal', methods=['POST'])
def add_student_terminal():
    """Launch terminal to add student via opencv_face_recognition.py"""
    global opencv_process
    try:
        # Get student name from request
        data = request.get_json()
        student_name = data.get('name', '').strip()
        
        if not student_name:
            return jsonify({
                "success": False,
                "message": "Student name is required"
            }), 400
        
        print(f"Launching OpenCV add student script for: {student_name}")
        
        # If already running, stop it first
        if opencv_process:
            try:
                opencv_process.terminate()
                opencv_process = None
                time.sleep(1)  # Give time for process to terminate
            except Exception as e:
                print(f"Error terminating existing process: {e}")
                pass
        
        # Path to the OpenCV script
        opencv_script = os.path.join(current_dir, 'Bio_Metric', 'opencv_face_recognition.py')
        
        # Launch the OpenCV script in a new terminal with the add_person command
        if sys.platform == 'win32':
            # Windows command using start cmd
            cmd = f'start cmd /K "python "{opencv_script}" --add_person "{student_name}""'
            subprocess.Popen(cmd, shell=True)
        else:
            # Linux/Mac command
            terminal_cmd = f"gnome-terminal --" if os.path.exists("/usr/bin/gnome-terminal") else "x-terminal-emulator -e"
            cmd = f'{terminal_cmd} python "{opencv_script}" --add_person "{student_name}"'
            subprocess.Popen(cmd, shell=True)
        
        return jsonify({
            "success": True,
            "message": f"Started registration process for student: {student_name}",
            "student_name": student_name
        })
    except Exception as e:
        print(f"Error launching add student script: {str(e)}")
        return jsonify({
            "success": False,
            "message": f"Error launching student registration: {str(e)}"
        }), 500

@app.route('/api/biometric/students', methods=['GET'])
def get_students():
    """Get list of registered students"""
    try:
        # Get registered students
        students = face_recognizer.get_registered_people()
        
        return jsonify({
            "success": True,
            "students": students
        })
    except Exception as e:
        print(f"Error getting students: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Error getting students: {str(e)}",
            "students": []
        }), 500

@app.route('/api/biometric/remove-student/<name>', methods=['DELETE'])
def remove_student(name):
    """Remove a student from the system"""
    try:
        # Remove student
        if face_recognizer.remove_person(name):
            return jsonify({
                "success": True,
                "message": f"Student {name} removed successfully"
            })
        else:
            return jsonify({
                "success": False,
                "message": f"Student {name} not found"
            }), 404
    except Exception as e:
        print(f"Error removing student: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Error removing student: {str(e)}"
        }), 500

@app.route('/api/biometric/stats', methods=['GET'])
def get_stats():
    """Get biometric system statistics"""
    try:
        # Get registered students count
        students = face_recognizer.get_registered_people()
        total_students = len(students)
        
        # Get attendance data
        attendance_file = os.path.join(data_dir, "attendance_records.json")
        attendance_excel = os.path.join(data_dir, "attendance.xlsx")
        
        # Default stats
        stats = {
            "totalStudents": total_students,
            "presentToday": 0,
            "absentToday": total_students,
            "avgAttendance": 0
        }
        
        # Try to get stats from Excel file first (more reliable)
        if os.path.exists(attendance_excel):
            try:
                print("Reading attendance from Excel file")
                df = pd.read_excel(attendance_excel)
                
                # Get today's date
                today = datetime.now().strftime("%Y-%m-%d")
                
                # Filter for today's records
                if 'Date' in df.columns:
                    # Convert date column to string for comparison
                    df['Date_Str'] = df['Date'].astype(str).str.split(' ').str[0]
                    today_df = df[df['Date_Str'] == today]
                    
                    if not today_df.empty:
                        # Count unique students present today
                        present_students = today_df['Name'].unique()
                        present_count = len(present_students)
                        
                        stats["presentToday"] = present_count
                        stats["absentToday"] = max(0, total_students - present_count)
                        
                        # Calculate average attendance (all dates)
                        all_dates = df['Date_Str'].unique()
                        attendance_rates = []
                        
                        for date in all_dates:
                            date_df = df[df['Date_Str'] == date]
                            present_on_date = len(date_df['Name'].unique())
                            rate = (present_on_date / max(1, total_students)) * 100
                            attendance_rates.append(rate)
                        
                        if attendance_rates:
                            stats["avgAttendance"] = round(sum(attendance_rates) / len(attendance_rates), 1)
            except Exception as e:
                print(f"Error reading Excel file: {str(e)}")
                # Continue to try JSON method as fallback
        
        if os.path.exists(attendance_file):
            try:
                with open(attendance_file, 'r') as f:
                    records = json.load(f)
                
                if records and len(records) > 0:
                    # Get today's date
                    today = datetime.now().strftime("%Y-%m-%d")
                    
                    # Find records for today
                    today_records = [r for r in records if r.get('date', '').startswith(today)]
                    
                    if today_records:
                        # Get the latest record for today
                        latest_record = today_records[-1]
                        present_students = set()
                        
                        # Collect all students present today
                        for record in today_records:
                            for student in record.get('students', []):
                                present_students.add(student.get('name', ''))
                        
                        present_count = len(present_students)
                        stats["presentToday"] = present_count
                        stats["absentToday"] = max(0, total_students - present_count)
                        
                        # Calculate average attendance for the past 30 days
                        if len(records) >= 2:
                            attendance_rates = []
                            student_names = [s['name'] for s in students]
                            
                            for record in records[-30:]:  # Last 30 records
                                present_in_record = set()
                                for student in record.get('students', []):
                                    present_in_record.add(student.get('name', ''))
                                
                                # Only calculate if there were students registered at that time
                                if student_names:
                                    rate = len(present_in_record) / len(student_names) * 100
                                    attendance_rates.append(rate)
                            
                            if attendance_rates:
                                stats["avgAttendance"] = round(sum(attendance_rates) / len(attendance_rates), 1)
            except Exception as e:
                print(f"Error reading attendance records: {str(e)}")
        
        return jsonify({
            "success": True,
            "data": stats
        })
    except Exception as e:
        print(f"Error getting stats: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Error getting stats: {str(e)}",
            "data": {
                "totalStudents": 0,
                "presentToday": 0,
                "absentToday": 0,
                "avgAttendance": 0
            }
        }), 500

@app.route('/api/biometric/view-attendance', methods=['GET'])
def view_attendance():
    """View attendance data"""
    try:
        attendance_file = os.path.join(data_dir, "attendance_records.json")
        attendance_excel = os.path.join(data_dir, "attendance.xlsx")
        
        formatted_data = []
        
        # Try to get data from Excel file first (more reliable)
        if os.path.exists(attendance_excel):
            try:
                print("Reading attendance from Excel file for viewing")
                df = pd.read_excel(attendance_excel)
                
                if not df.empty:
                    for index, row in df.iterrows():
                        # Extract date and time
                        try:
                            date_str = str(row.get('Date', ''))
                            if ' ' in date_str:
                                date_part = date_str.split(' ')[0]
                                time_part = date_str.split(' ')[1].split('.')[0] if '.' in date_str.split(' ')[1] else date_str.split(' ')[1]
                            else:
                                date_part = date_str
                                time_part = "00:00:00"
                            
                            formatted_data.append({
                                'id': index + 1,
                                'name': str(row.get('Name', '')),
                                'date': date_part,
                                'time': time_part,
                                'status': 'present'
                            })
                        except Exception as e:
                            print(f"Error processing attendance row: {e}")
                    
                    # If we got data from Excel, return it
                    if formatted_data:
                        return jsonify({
                            "success": True,
                            "data": formatted_data
                        })
            except Exception as e:
                print(f"Error reading Excel attendance file: {str(e)}")
                # Continue to try JSON method as fallback
        
        # Fallback to JSON file
        if not os.path.exists(attendance_file):
            return jsonify({
                "success": True,
                "data": []
            })
        
        try:
            with open(attendance_file, 'r') as f:
                records = json.load(f)
            
            # Format records for display
            formatted_data = []
            for session in records:
                session_date = session.get('date', '')
                for student in session.get('students', []):
                    student_name = student.get('name', '')
                    student_time = student.get('time', '')
                    formatted_data.append({
                        'id': len(formatted_data) + 1,
                        'name': student_name,
                        'date': session_date.split()[0] if ' ' in session_date else session_date,  # Just the date part
                        'time': student_time,
                        'status': 'present'
                    })
            
            return jsonify({
                "success": True,
                "data": formatted_data
            })
        except Exception as e:
            print(f"Error reading attendance records: {str(e)}")
            return jsonify({
                "success": False,
                "error": f"Error reading attendance records: {str(e)}",
                "data": []
            }), 500
            
    except Exception as e:
        print(f"Error getting attendance: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Error getting attendance: {str(e)}",
            "data": []
        }), 500

@app.route('/api/biometric/export-data', methods=['POST'])
def export_attendance_data():
    """Export attendance data to a file format"""
    try:
        # Get the requested format
        data = request.get_json()
        format_type = data.get('format', 'xlsx')
        
        # Get all attendance records
        records = []
        
        # Get attendance records file path
        attendance_file = os.path.join(data_dir, "attendance_records.json")
        
        if os.path.exists(attendance_file):
            try:
                with open(attendance_file, 'r') as f:
                    records = json.load(f)
            except:
                records = []
        
        if not records:
            # Return empty file if no records
            if format_type == 'csv':
                content = "Date,Time,Name,Status\n"
                return content, 200, {
                    'Content-Type': 'text/csv',
                    'Content-Disposition': 'attachment; filename=attendance.csv'
                }
            else:
                # Return empty Excel file
                df = pd.DataFrame(columns=['Date', 'Time', 'Name', 'Status'])
                output = io.BytesIO()
                with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
                    df.to_excel(writer, sheet_name='Attendance', index=False)
                output.seek(0)
                return output.getvalue(), 200, {
                    'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'Content-Disposition': 'attachment; filename=attendance.xlsx'
                }
        
        # Format the records for export
        formatted_records = []
        for session in records:
            session_date = session.get('date', '')
            for student in session.get('students', []):
                student_name = student.get('name', '')
                student_time = student.get('time', '')
                formatted_records.append({
                    'Date': session_date,
                    'Time': student_time,
                    'Name': student_name,
                    'Status': 'Present'
                })
        
        # Export based on requested format
        if format_type == 'csv':
            import csv
            import io
            output = io.StringIO()
            fieldnames = ['Date', 'Time', 'Name', 'Status']
            writer = csv.DictWriter(output, fieldnames=fieldnames)
            writer.writeheader()
            for record in formatted_records:
                writer.writerow(record)
            
            return output.getvalue(), 200, {
                'Content-Type': 'text/csv',
                'Content-Disposition': 'attachment; filename=attendance.csv'
            }
        else:
            # Export as Excel
            import pandas as pd
            import io
            df = pd.DataFrame(formatted_records)
            output = io.BytesIO()
            with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
                df.to_excel(writer, sheet_name='Attendance', index=False)
            output.seek(0)
            
            return output.getvalue(), 200, {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': 'attachment; filename=attendance.xlsx'
            }
    except Exception as e:
        print(f"Error exporting data: {str(e)}")
        return jsonify({
            "success": False,
            "message": f"Error exporting attendance data: {str(e)}"
        }), 500

if __name__ == '__main__':
    try:
        print("Starting Flask API server on port 5001")
        print(f"Face recognition system: {'OpenCV fallback' if 'SimpleOpenCVFaceRecognizer' in str(type(face_recognizer)) else 'face_recognition library'}")
        print(f"Data directory: {data_dir}")
        print(f"People directory: {os.path.join(data_dir, 'Bio_Metric', 'people')}")
        
        # Create directories if they don't exist
        os.makedirs(os.path.join(data_dir, 'Bio_Metric', 'people'), exist_ok=True)
        
        app.run(host='0.0.0.0', port=5001, debug=True)
    except Exception as e:
        print(f"Error starting server: {str(e)}")
