#!/usr/bin/env python3
"""
Real-time Face Recognition Application
Main application that captures video from camera and recognizes faces
"""

import cv2
import sys
import os
from datetime import datetime

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from face_recognizer import FaceRecognizer
    from face_detector import FaceDetector
    from attendance_tracker import AttendanceTracker
except ImportError:
    print("Error: Required libraries not installed.")
    print("Please install required packages:")
    print("pip install -r requirements.txt")
    sys.exit(1)

class FaceRecognitionApp:
    def __init__(self):
        self.recognizer = FaceRecognizer()
        self.detector = FaceDetector()
        self.attendance = AttendanceTracker()
        self.cap = None
        self.running = False
        
        # Statistics
        self.frame_count = 0
        self.recognition_count = 0
        
        # Attendance tracking
        self.last_recognition_time = {}  # Track when each person was last recognized
        
    def start_camera(self, camera_index=0):
        """
        Initialize and start the camera
        """
        try:
            self.cap = cv2.VideoCapture(camera_index)
            
            # Set camera properties for better performance
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            self.cap.set(cv2.CAP_PROP_FPS, 30)
            
            if not self.cap.isOpened():
                raise Exception(f"Could not open camera {camera_index}")
            
            print(f"Camera {camera_index} initialized successfully")
            return True
            
        except Exception as e:
            print(f"Error initializing camera: {e}")
            return False
    
    def run(self):
        """
        Main application loop
        """
        if not self.start_camera():
            return
        
        print("=" * 60)
        print("Face Recognition System - RUNNING")
        print("=" * 60)
        print("Controls:")
        print("  'q' or 'ESC' - Quit")
        print("  's' - Save screenshot")
        print("  'r' - Reset statistics")
        print("  'h' - Toggle help display")
        print("  'a' - Show attendance summary")
        print("=" * 60)
        
        # Get list of known people
        known_people = self.recognizer.list_known_people()
        if known_people:
            print(f"Known people: {', '.join(known_people)}")
        else:
            print("No people in database. Use train_faces.py to add people first.")
        
        print("\nStarting recognition... (Press 'q' to quit)")
        
        self.running = True
        show_help = True
        
        while self.running:
            ret, frame = self.cap.read()
            if not ret:
                print("Error: Could not read frame from camera")
                break
            
            self.frame_count += 1
            
            # Flip frame horizontally for mirror effect
            frame = cv2.flip(frame, 1)
            
            # Perform face recognition
            face_data = self.recognizer.recognize_faces(frame)
            
            # Draw faces and names
            if face_data:
                current_time = datetime.now()
                
                for name, location in face_data:
                    if name != "Unknown":
                        self.recognition_count += 1
                        
                        # Auto-attendance: Mark attendance if person hasn't been seen in last 5 minutes
                        if (name not in self.last_recognition_time or 
                            (current_time - self.last_recognition_time[name]).seconds > 300):  # 5 minutes
                            
                            success = self.attendance.mark_attendance(name)
                            if success:
                                print(f"🎯 ATTENDANCE MARKED: {name} - Present at {current_time.strftime('%H:%M:%S')}")
                            
                            self.last_recognition_time[name] = current_time
                
                frame = self.recognizer.draw_faces(frame, face_data)
            
            # Add status information to frame
            self.add_status_info(frame, face_data, show_help)
            
            # Display the frame
            cv2.imshow('Face Recognition System', frame)
            
            # Handle key presses
            key = cv2.waitKey(1) & 0xFF
            
            if key == ord('q') or key == 27:  # 'q' or ESC
                self.running = False
            
            elif key == ord('s'):  # Save screenshot
                self.save_screenshot(frame)
            
            elif key == ord('r'):  # Reset statistics
                self.frame_count = 0
                self.recognition_count = 0
                print("Statistics reset")
            
            elif key == ord('h'):  # Toggle help
                show_help = not show_help
            
            elif key == ord('a'):  # Show attendance summary
                self.show_attendance_summary()
        
        self.cleanup()
    
    def add_status_info(self, frame, face_data, show_help):
        """
        Add status information overlay to frame
        """
        h, w = frame.shape[:2]
        
        # Background for status info
        overlay = frame.copy()
        cv2.rectangle(overlay, (10, 10), (w-10, 120 if show_help else 80), (0, 0, 0), -1)
        cv2.addWeighted(overlay, 0.7, frame, 0.3, 0, frame)
        
        # Status text
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.5
        color = (255, 255, 255)
        thickness = 1
        
        # Frame info
        cv2.putText(frame, f"Frames: {self.frame_count}", (20, 30), font, font_scale, color, thickness)
        cv2.putText(frame, f"Recognitions: {self.recognition_count}", (20, 50), font, font_scale, color, thickness)
        
        # Current detections
        if face_data:
            detected_names = [name for name, _ in face_data]
            names_text = f"Detected: {', '.join(detected_names)}"
            cv2.putText(frame, names_text, (20, 70), font, font_scale, (0, 255, 0), thickness)
        else:
            cv2.putText(frame, "No faces detected", (20, 70), font, font_scale, (0, 0, 255), thickness)
        
        # Help text
        if show_help:
            cv2.putText(frame, "Controls: Q=Quit, S=Screenshot, R=Reset, H=Help, A=Attendance", 
                       (20, 100), font, font_scale, (255, 255, 0), thickness)
        
        # Timestamp
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        text_size = cv2.getTextSize(timestamp, font, font_scale, thickness)[0]
        cv2.putText(frame, timestamp, (w - text_size[0] - 20, h - 20), 
                   font, font_scale, color, thickness)
    
    def show_attendance_summary(self):
        """
        Show attendance summary in console
        """
        print("\n" + "=" * 50)
        print("📊 ATTENDANCE SUMMARY")
        print("=" * 50)
        
        # Today's attendance
        today_attendance = self.attendance.get_today_attendance()
        if today_attendance:
            print("✅ Present Today:")
            for person, status in today_attendance.items():
                print(f"   {person}: {status}")
        else:
            print("❌ No attendance marked today")
        
        print("\n📈 7-Day Attendance Summary:")
        summary = self.attendance.get_attendance_summary(7)
        if summary:
            for person, stats in summary.items():
                print(f"   {person}: {stats['present']}/{stats['total']} days ({stats['percentage']}%)")
        else:
            print("   No attendance data available")
        
        print("=" * 50 + "\n")
    
    def save_screenshot(self, frame):
        """
        Save current frame as screenshot
        """
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"screenshot_{timestamp}.jpg"
        
        # Create screenshots directory if it doesn't exist
        os.makedirs("screenshots", exist_ok=True)
        filepath = os.path.join("screenshots", filename)
        
        cv2.imwrite(filepath, frame)
        print(f"Screenshot saved: {filepath}")
    
    def cleanup(self):
        """
        Clean up resources
        """
        if self.cap:
            self.cap.release()
        cv2.destroyAllWindows()
        
        print("\n" + "=" * 60)
        print("Face Recognition System - STOPPED")
        print(f"Total frames processed: {self.frame_count}")
        print(f"Total recognitions: {self.recognition_count}")
        print(f"📋 Attendance saved to: {self.attendance.excel_file}")
        print("=" * 60)
        
        # Show final attendance summary
        self.show_attendance_summary()

def main():
    """
    Main function
    """
    print("Initializing Face Recognition System...")
    
    try:
        app = FaceRecognitionApp()
        app.run()
    
    except KeyboardInterrupt:
        print("\nProgram interrupted by user")
    
    except Exception as e:
        print(f"Error: {e}")
        print("\nTroubleshooting:")
        print("1. Make sure your camera is connected and working")
        print("2. Install required packages: pip install -r requirements.txt")
        print("3. Add some people to the database using train_faces.py")

if __name__ == "__main__":
    main()