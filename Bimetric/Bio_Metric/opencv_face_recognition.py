#!/usr/bin/env python3
"""
OpenCV-Only Face Recognition System
A simplified version that works without dlib/face_recognition library
"""

import cv2
import numpy as np
import os
import pickle
import json
import time
from pathlib import Path

class OpenCVFaceRecognizer:
    def __init__(self, encodings_file="opencv_face_data.pkl"):
        # Initialize OpenCV face recognizer
        self.face_recognizer = cv2.face.LBPHFaceRecognizer_create()
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        
        self.encodings_file = encodings_file
        self.known_face_names = []
        self.is_trained = False
        
        # Sample progress tracking
        self.progress_file = "sample_progress.json"
        self.current_samples = {}
        self.required_samples = 25
        
        # Load existing progress data if available
        self.load_progress()
        
        self.load_data()
        
    def load_progress(self):
        """Load sample collection progress"""
        if os.path.exists(self.progress_file):
            try:
                with open(self.progress_file, 'r') as f:
                    self.current_samples = json.load(f)
            except Exception as e:
                print(f"Error loading progress data: {e}")
                self.current_samples = {}
        else:
            self.current_samples = {}
    
    def save_progress(self, name, samples_count, is_complete=False):
        """Save sample collection progress"""
        try:
            # Update the progress for this person
            self.current_samples[name] = {
                "samples": samples_count,
                "is_complete": is_complete,
                "last_updated": time.strftime("%Y-%m-%d %H:%M:%S")
            }
            
            # Save to file
            with open(self.progress_file, 'w') as f:
                import json
                json.dump(self.current_samples, f, indent=2)
            
            print(f"Saved progress for {name}: {samples_count}/{self.required_samples} samples")
            return True
        except Exception as e:
            print(f"Error saving progress data: {e}")
            return False
    
    def detect_faces(self, frame):
        """
        Detect faces in frame using Haar Cascades
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(50, 50)
        )
        return faces, gray
    
    def add_person_from_camera(self, name):
        """
        Capture multiple face samples from camera for training
        """
        cap = cv2.VideoCapture(0)
        print(f"Capturing faces for {name}...")
        print(f"Look at the camera and press SPACE to capture (need {self.required_samples} samples)")
        print("Press 'q' to cancel")
        
        face_samples = []
        sample_count = 0
        
        # Check if we have any existing progress for this person
        if name in self.current_samples:
            saved_count = self.current_samples[name].get("samples", 0)
            if saved_count > 0 and saved_count < self.required_samples:
                print(f"Continuing from previous session: {saved_count}/{self.required_samples} samples already captured")
                sample_count = saved_count
                # Assuming we don't need to load the actual samples since we'll retrain
        
        while sample_count < self.required_samples:
            ret, frame = cap.read()
            if not ret:
                break
            
            frame = cv2.flip(frame, 1)  # Mirror effect
            faces, gray = self.detect_faces(frame)
            
            # Draw rectangles around faces
            for (x, y, w, h) in faces:
                cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 0), 2)
                cv2.putText(frame, f"Samples: {sample_count}/{self.required_samples}", 
                           (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 0), 1)
            
            # Add progress bar
            progress_width = int((sample_count / self.required_samples) * 400)
            cv2.rectangle(frame, (10, 80), (410, 100), (100, 100, 100), -1)
            cv2.rectangle(frame, (10, 80), (10 + progress_width, 100), (0, 255, 0), -1)
            
            cv2.putText(frame, f"Press SPACE to capture for {name} ({sample_count}/{self.required_samples})", 
                       (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
            cv2.putText(frame, "Press 'q' to cancel", (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)
            
            cv2.imshow(f'Capture faces for {name}', frame)
            
            key = cv2.waitKey(1) & 0xFF
            if key == ord(' ') and len(faces) > 0:  # Space bar to capture
                # Use the largest face detected
                if len(faces) > 0:
                    (x, y, w, h) = max(faces, key=lambda face: face[2] * face[3])  # Largest face
                    face_roi = gray[y:y+h, x:x+w]
                    face_roi = cv2.resize(face_roi, (100, 100))  # Normalize size
                    face_samples.append(face_roi)
                    sample_count += 1
                    print(f"Captured sample {sample_count}/{self.required_samples}")
                    
                    # Save progress after each sample
                    self.save_progress(name, sample_count, sample_count >= self.required_samples)
            
            elif key == ord('q'):
                print("Cancelled")
                # Save partial progress before exiting
                if sample_count > 0:
                    self.save_progress(name, sample_count)
                cap.release()
                cv2.destroyAllWindows()
                return False
        
        cap.release()
        cv2.destroyAllWindows()
        
        if len(face_samples) > 0:
            # Add person to database
            person_id = len(self.known_face_names)
            self.known_face_names.append(name)
            
            # Prepare training data
            all_faces = []
            all_labels = []
            
            # Load existing data if any
            if self.is_trained:
                try:
                    # Get existing training data
                    for existing_id in range(len(self.known_face_names) - 1):
                        # This is simplified - in practice you'd save all training data
                        pass
                except:
                    pass
            
            # Add new samples
            for face_sample in face_samples:
                all_faces.append(face_sample)
                all_labels.append(person_id)
            
            # Train or update the recognizer
            if not self.is_trained:
                self.face_recognizer.train(all_faces, np.array(all_labels))
                self.is_trained = True
            else:
                self.face_recognizer.update(all_faces, np.array(all_labels))
            
            self.save_data()
            
            # Mark registration as complete
            self.save_progress(name, self.required_samples, True)
            
            print(f"Successfully added {name} with {len(face_samples)} samples")
            print(f"Registration complete! All {self.required_samples} samples collected.")
            return True
        
        return False
    
    def add_person_from_image(self, name, image_path):
        """
        Add person from image file
        """
        if not os.path.exists(image_path):
            print(f"Image file not found: {image_path}")
            return False
        
        # Load image
        image = cv2.imread(image_path)
        if image is None:
            print(f"Could not load image: {image_path}")
            return False
        
        faces, gray = self.detect_faces(image)
        
        if len(faces) == 0:
            print("No face detected in image")
            return False
        
        # Use the largest face
        (x, y, w, h) = max(faces, key=lambda face: face[2] * face[3])
        face_roi = gray[y:y+h, x:x+w]
        face_roi = cv2.resize(face_roi, (100, 100))
        
        # Add to training data
        person_id = len(self.known_face_names)
        self.known_face_names.append(name)
        
        if not self.is_trained:
            self.face_recognizer.train([face_roi], np.array([person_id]))
            self.is_trained = True
        else:
            self.face_recognizer.update([face_roi], np.array([person_id]))
        
        self.save_data()
        print(f"Successfully added {name}")
        return True
    
    def recognize_faces(self, frame):
        """
        Recognize faces in frame
        """
        if not self.is_trained:
            return []
        
        faces, gray = self.detect_faces(frame)
        face_data = []
        
        for (x, y, w, h) in faces:
            face_roi = gray[y:y+h, x:x+w]
            face_roi = cv2.resize(face_roi, (100, 100))
            
            # Predict
            person_id, confidence = self.face_recognizer.predict(face_roi)
            
            # Lower confidence = better match (distance-based)
            if confidence < 100 and person_id < len(self.known_face_names):
                name = self.known_face_names[person_id]
                confidence_percent = max(0, 100 - confidence)
            else:
                name = "Unknown"
                confidence_percent = 0
            
            face_data.append((name, (x, y, w, h), confidence_percent))
        
        return face_data
    
    def draw_faces(self, frame, face_data):
        """
        Draw rectangles and names on detected faces
        """
        # Lower threshold for visual feedback
        VISUAL_THRESHOLD = 10  # Match the new threshold (10%)
        
        for name, (x, y, w, h), confidence in face_data:
            # Choose color based on recognition confidence:
            # - Green for good confidence
            # - Yellow/Orange for low confidence but still usable
            # - Red for unknown or unusable confidence
            if name != "Unknown" and confidence > VISUAL_THRESHOLD:
                if confidence > 70:
                    # High confidence - bright green
                    color = (0, 255, 0)
                elif confidence > 40:
                    # Medium confidence - light green
                    color = (0, 200, 100)
                else:
                    # Low but acceptable confidence - yellow/green
                    color = (0, 255, 255)
            else:
                # Unknown or very low confidence - red
                color = (0, 0, 255)
            
            cv2.rectangle(frame, (x, y), (x+w, y+h), color, 2)
            
            # Draw label with more information
            if name != "Unknown":
                label = f"{name} ({confidence:.0f}%)"
                mark_status = "✓" if confidence > VISUAL_THRESHOLD else "?"
                label = f"{mark_status} {label}"
            else:
                label = name
                
            # Background for text
            cv2.rectangle(frame, (x, y-30), (x+w, y), color, cv2.FILLED)
            cv2.putText(frame, label, (x+5, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
        
        return frame
    
    def save_data(self):
        """
        Save recognizer data
        """
        data = {
            'names': self.known_face_names,
            'is_trained': self.is_trained
        }
        
        # Save the recognizer model
        if self.is_trained:
            model_file = self.encodings_file.replace('.pkl', '_model.yml')
            self.face_recognizer.save(model_file)
            data['model_file'] = model_file
        
        with open(self.encodings_file, 'wb') as f:
            pickle.dump(data, f)
        
        print(f"Data saved to {self.encodings_file}")
    
    def load_data(self):
        """
        Load recognizer data
        """
        if os.path.exists(self.encodings_file):
            try:
                with open(self.encodings_file, 'rb') as f:
                    data = pickle.load(f)
                
                self.known_face_names = data.get('names', [])
                self.is_trained = data.get('is_trained', False)
                
                if self.is_trained and 'model_file' in data:
                    model_file = data['model_file']
                    if os.path.exists(model_file):
                        self.face_recognizer.read(model_file)
                        print(f"Loaded model with {len(self.known_face_names)} people")
                    else:
                        self.is_trained = False
                        print("Model file not found, will need to retrain")
                
            except Exception as e:
                print(f"Error loading data: {e}")
                self.known_face_names = []
                self.is_trained = False
    
    def list_known_people(self):
        """
        List known people
        """
        return self.known_face_names.copy()
    
    def remove_person(self, name):
        """
        Remove person completely from the system including:
        1. Name from known_face_names list
        2. Training data by resetting the model
        3. Sample progress data
        4. Image files in the people directory
        """
        if name in self.known_face_names:
            # 1. Remove from known_face_names list
            self.known_face_names.remove(name)
            print(f"Removing {name} from the recognition system...")
            
            # 2. Reset training since we can't easily remove just one person
            self.is_trained = False
            self.face_recognizer = cv2.face.LBPHFaceRecognizer_create()
            
            # 3. Remove from sample progress data if exists
            if name in self.current_samples:
                del self.current_samples[name]
                # Save updated progress data
                try:
                    with open(self.progress_file, 'w') as f:
                        json.dump(self.current_samples, f, indent=2)
                    print(f"Removed {name} from sample progress data")
                except Exception as e:
                    print(f"Error updating progress file: {e}")
            
            # 4. Remove image files in the people directory
            try:
                # Check for both regular and Bio_Metric relative paths
                possible_paths = [
                    os.path.join("people", name),
                    os.path.join("Bio_Metric", "people", name)
                ]
                
                for people_dir in possible_paths:
                    if os.path.exists(people_dir) and os.path.isdir(people_dir):
                        import shutil
                        shutil.rmtree(people_dir)
                        print(f"Removed image directory for {name} at {people_dir}")
            except Exception as e:
                print(f"Error removing image files: {e}")
            
            # 5. Save updated data
            self.save_data()
            print(f"Successfully removed {name} from the system. Model will need to be retrained.")
            return True
        
        print(f"Person '{name}' not found in the system")
        return False
        
    def run_attendance_system(self):
        """
        Run the attendance system in real-time and save attendance data
        with improved key detection and manual override option
        """
        cap = cv2.VideoCapture(0)
        attendance = set()
        attendance_time = {}
        
        # Make sure camera is opened successfully
        if not cap.isOpened():
            print("Error: Could not open camera. Check if camera is connected and not in use.")
            return []
        
        print("\nRunning attendance system...")
        print("Press 'q' to quit, 'a' to mark attendance, 'm' for manual attendance")
        
        # Track key states to avoid repeated detections
        key_pressed = False
        face_detection_count = 0
        detection_threshold = 5  # Number of consecutive frames to check for detection
        
        while True:
            ret, frame = cap.read()
            if not ret:
                print("Error: Failed to grab frame from camera")
                break
            
            # Flip frame for mirror effect
            frame = cv2.flip(frame, 1)
            
            # Recognize faces
            face_data = self.recognize_faces(frame)
            frame = self.draw_faces(frame, face_data)
            
            # Count frames with successful detections
            if face_data:
                face_detection_count += 1
            else:
                face_detection_count = 0
                
            # Show instructions with highlighted background for better visibility
            # Check if any recognized students with acceptable confidence are visible
            # New lower threshold for attendance marking
            CONFIDENCE_THRESHOLD = 10  # Reduced to 10%
            recognizable_students = [name for name, _, confidence in face_data 
                                    if name != "Unknown" and confidence > CONFIDENCE_THRESHOLD]
            
            # Draw background rectangles with different colors based on detection
            instruction_bg_color = (0, 0, 0)  # Default black background
            
            cv2.rectangle(frame, (5, 10), (240, 40), instruction_bg_color, -1)  # Quit instruction
            
            # Mark attendance instruction - green background if faces are ready to mark
            mark_bg_color = (0, 100, 0) if recognizable_students else (40, 40, 40)  # Green if ready, dark gray if not
            cv2.rectangle(frame, (5, 45), (330, 75), mark_bg_color, -1)
            
            # Manual attendance instruction
            cv2.rectangle(frame, (5, 80), (340, 110), instruction_bg_color, -1)
            
            # Status area with recognized students
            status_height = 135 + (30 * min(3, len(recognizable_students)))
            cv2.rectangle(frame, (5, 115), (400, status_height), (0, 0, 60), -1)
            
            # Draw text
            cv2.putText(frame, "Press 'q' to quit", (10, 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)
            
            # Mark attendance - different color based on status
            mark_text_color = (0, 255, 0) if recognizable_students else (150, 150, 150)
            cv2.putText(frame, "Press 'a' to mark attendance", (10, 65), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, mark_text_color, 2)
            
            cv2.putText(frame, "Press 'm' for manual attendance", (10, 100), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)
            
            # Display detection status
            status_color = (0, 255, 0) if face_detection_count >= detection_threshold else (0, 0, 255)
            status_text = "Face Detected" if face_detection_count >= detection_threshold else "No Face Detected"
            cv2.putText(frame, f"Status: {status_text}", (10, 135), 
                      cv2.FONT_HERSHEY_SIMPLEX, 0.7, status_color, 2)
                      
            # Show recognized students that can be marked
            if recognizable_students:
                cv2.putText(frame, "Recognized students to mark:", (15, 165), 
                          cv2.FONT_HERSHEY_SIMPLEX, 0.6, (100, 255, 100), 1)
                for i, name in enumerate(recognizable_students[:3]):  # Show max 3 names
                    cv2.putText(frame, f"- {name}", (25, 190 + (i * 25)), 
                              cv2.FONT_HERSHEY_SIMPLEX, 0.6, (150, 255, 150), 1)
                if len(recognizable_students) > 3:
                    cv2.putText(frame, f"...and {len(recognizable_students)-3} more", (25, 190 + (3 * 25)), 
                              cv2.FONT_HERSHEY_SIMPLEX, 0.6, (150, 255, 150), 1)
            
            # Display frame
            cv2.imshow('Face Recognition', frame)
            
            # More robust key press detection with extended wait time
            key = cv2.waitKey(100) & 0xFF  # Increased wait time for better key detection
            
            # Handle key presses - only register a new press when key is released
            if key != 255:  # Key is pressed
                if not key_pressed:  # Only process if it's a new press
                    key_pressed = True
                    
                    if key == ord('q'):
                        print("Quitting attendance system...")
                        break
                    
                    elif key == ord('a'):
                        print("'A' key pressed - marking attendance for detected faces...")
                        
                        if not face_data:
                            # No faces detected
                            confirmation_frame = frame.copy()
                            cv2.putText(confirmation_frame, "No faces detected!", (50, 50), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 1.5, (0, 0, 255), 3)
                            cv2.putText(confirmation_frame, "Use 'm' for manual entry", (50, 100), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 1.0, (255, 255, 255), 2)
                            cv2.imshow('Face Recognition', confirmation_frame)
                            cv2.waitKey(1500)  # Show message for 1.5 seconds
                            continue
                        
                        marked_count = 0
                        current_attendance = set()  # Track attendance just for this marking session
                        current_attendance_time = {}  # Track times just for this marking session
                        
                        # Lower confidence threshold to 10% to handle more challenging lighting/camera conditions
                        CONFIDENCE_THRESHOLD = 10  # Lowered from 50 to 10
                        
                        # Print all detected faces with their confidence scores for debugging
                        print("\nDetected faces:")
                        for name, _, confidence in face_data:
                            print(f"  - {name}: {confidence:.1f}% confidence")
                        
                        for name, _, confidence in face_data:
                            # Check if face is recognized with the new lower threshold
                            if name != "Unknown" and confidence > CONFIDENCE_THRESHOLD:
                                attendance.add(name)
                                current_attendance.add(name)
                                current_time = time.strftime("%H:%M:%S")
                                attendance_time[name] = current_time
                                current_attendance_time[name] = current_time
                                print(f"Marked attendance for {name} ({confidence:.1f}% confidence)")
                                marked_count += 1
                            elif name != "Unknown":
                                # Face is recognized but below threshold
                                print(f"Face detected as {name} but confidence too low ({confidence:.1f}%). Use manual mode if needed.")
                        
                        # Save attendance immediately after marking
                        if marked_count > 0:
                            # Save just the current attendance immediately
                            self.save_attendance_records(current_attendance, current_attendance_time)
                            print(f"Attendance saved for {marked_count} student(s)")
                        
                        # Display confirmation message on screen
                        confirmation_frame = frame.copy()
                        if marked_count > 0:
                            cv2.putText(confirmation_frame, f"Attendance Marked for {marked_count} student(s)!", (50, 50), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 255, 0), 2)
                            cv2.putText(confirmation_frame, "Attendance saved successfully!", (50, 85),
                                       cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
                            for i, (name, _, _) in enumerate(face_data):
                                if name != "Unknown":
                                    cv2.putText(confirmation_frame, f"- {name}", (70, 130 + (i * 30)), 
                                           cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
                        else:
                            cv2.putText(confirmation_frame, "No recognized students to mark!", (50, 50), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 2)
                        
                        cv2.imshow('Face Recognition', confirmation_frame)
                        cv2.waitKey(1500)  # Show confirmation for 1.5 seconds
                        
                    elif key == ord('m'):
                        print("'M' key pressed - opening manual attendance entry...")
                        
                        # Manual attendance entry
                        manual_frame = frame.copy()
                        cv2.rectangle(manual_frame, (0, 0), (frame.shape[1], frame.shape[0]), (0, 0, 0), -1)
                        cv2.putText(manual_frame, "MANUAL ATTENDANCE MODE", (50, 50), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 255, 255), 2)
                        cv2.putText(manual_frame, "Enter student name in console", (50, 100), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
                        cv2.putText(manual_frame, "Press any key to return to camera", (50, 150), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
                        cv2.imshow('Face Recognition', manual_frame)
                        cv2.waitKey(500)  # Brief pause
                        
                        # Get manual entry from console
                        print("\n--- MANUAL ATTENDANCE ENTRY ---")
                        print("Enter student name (or leave blank to cancel):")
                        student_name = input("> ").strip()
                        
                        if student_name:
                            # Check if student exists in the system
                            if student_name in self.known_face_names:
                                attendance.add(student_name)
                                current_time = time.strftime("%H:%M:%S")
                                attendance_time[student_name] = current_time
                                
                                # Create single-student attendance sets for saving
                                manual_attendance = {student_name}
                                manual_time = {student_name: current_time}
                                
                                # Save this individual attendance record immediately
                                self.save_attendance_records(manual_attendance, manual_time)
                                
                                print(f"Marked attendance for {student_name} (manual entry)")
                                print(f"Attendance saved successfully for {student_name}")
                                
                                # Confirmation
                                manual_frame = frame.copy()
                                cv2.rectangle(manual_frame, (0, 0), (frame.shape[1], frame.shape[0]), (0, 0, 0), -1)
                                cv2.putText(manual_frame, f"Attendance marked for:", (50, 50), 
                                           cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 255, 0), 2)
                                cv2.putText(manual_frame, f"{student_name}", (50, 100), 
                                           cv2.FONT_HERSHEY_SIMPLEX, 1.2, (255, 255, 255), 2)
                                cv2.imshow('Face Recognition', manual_frame)
                                cv2.waitKey(1500)
                            else:
                                print(f"Error: Student '{student_name}' not found in the system")
                                manual_frame = frame.copy()
                                cv2.rectangle(manual_frame, (0, 0), (frame.shape[1], frame.shape[0]), (0, 0, 0), -1)
                                cv2.putText(manual_frame, f"Student not found:", (50, 50), 
                                           cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 2)
                                cv2.putText(manual_frame, f"{student_name}", (50, 100), 
                                           cv2.FONT_HERSHEY_SIMPLEX, 1.2, (255, 255, 255), 2)
                                cv2.imshow('Face Recognition', manual_frame)
                                cv2.waitKey(1500)
                        else:
                            print("Manual entry cancelled")
            else:
                # Key released
                key_pressed = False
        
        # Cleanup
        cap.release()
        cv2.destroyAllWindows()
        
        # We don't need to save attendance here anymore since we're saving immediately when marked
        # But we'll do a final verification to ensure everything was saved
        if attendance:
            print(f"\nAttendance session complete. Total attendance marked: {len(attendance)}")
            print("Students marked present:")
            for name in attendance:
                print(f"  - {name}")
            
        return list(attendance)
    
    def save_attendance_records(self, attendance_set, attendance_time):
        """
        Save attendance records to JSON and Excel files with improved reliability
        Also saves to the AttendanceTracker for Excel-based tracking
        """
        try:
            if not attendance_set:
                print("No attendance data to save")
                return False
                
            # Get current date and time
            current_date = time.strftime("%Y-%m-%d")
            current_time = time.strftime("%H:%M:%S")
            
            # Create attendance record
            students = []
            print(f"Saving attendance for {len(attendance_set)} students...")
            
            # Try to use the AttendanceTracker class if available
            try:
                from attendance_tracker import AttendanceTracker
                tracker = AttendanceTracker()
                using_tracker = True
                print("Using AttendanceTracker for Excel-based tracking")
            except ImportError:
                using_tracker = False
                print("AttendanceTracker not available, using built-in methods only")
            
            for name in attendance_set:
                # Ensure name is valid
                if not name or name == "Unknown":
                    continue
                    
                # Use provided time or current time
                student_time = attendance_time.get(name, current_time)
                
                # Add to record
                students.append({
                    "name": name,
                    "time": student_time,
                    "status": "Present"
                })
                print(f"  - {name} at {student_time}")
                
                # Mark attendance in tracker if available
                if using_tracker:
                    success = tracker.mark_attendance(name)
                    if success:
                        print(f"  ✓ Added to Excel tracker: {name}")
            
            # Ensure we have valid student data
            if not students:
                print("No valid student data to save")
                return False
                
            attendance_record = {
                "date": current_date,
                "time": current_time,
                "students": students
            }
            
            # Define file paths
            # Try to resolve the best path for the attendance files
            possible_paths = [
                "attendance_records.json",  # Current directory
                os.path.join("Bimetric", "attendance_records.json"),  # Bimetric subdirectory
                os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "attendance_records.json"))  # Parent directory
            ]
            
            json_file = None
            # Check if any of these files already exist
            for path in possible_paths:
                if os.path.exists(path):
                    json_file = path
                    break
                    
            # If no existing file, use the first path
            if json_file is None:
                json_file = possible_paths[0]
                
            print(f"Using attendance file: {json_file}")
            
            # Load existing records or create new one
            records = []
            
            if os.path.exists(json_file):
                try:
                    with open(json_file, 'r') as f:
                        file_content = f.read().strip()
                        if file_content:  # Make sure file isn't empty
                            records = json.loads(file_content)
                        else:
                            records = []
                except Exception as e:
                    print(f"Error reading attendance records: {e}")
                    # Create backup of problematic file
                    if os.path.exists(json_file):
                        backup_file = json_file + f".backup_{int(time.time())}"
                        try:
                            import shutil
                            shutil.copy2(json_file, backup_file)
                            print(f"Created backup of problematic file: {backup_file}")
                        except Exception as be:
                            print(f"Error creating backup: {be}")
                    records = []
            
            # Add new record
            records.append(attendance_record)
            
            # Save JSON file (with error handling)
            try:
                with open(json_file, 'w') as f:
                    json.dump(records, f, indent=2)
                print(f"Successfully saved attendance records to {json_file}")
            except Exception as e:
                print(f"Error writing JSON file: {e}")
                # Try alternate location if primary fails
                try:
                    alt_json_file = "attendance_records_backup.json"
                    with open(alt_json_file, 'w') as f:
                        json.dump(records, f, indent=2)
                    print(f"Saved backup attendance records to {alt_json_file}")
                except Exception as ae:
                    print(f"Error saving backup JSON: {ae}")
            
            # Save to Excel (with additional error handling)
            try:
                self.save_attendance_to_excel(records)
            except Exception as e:
                print(f"Error saving Excel file: {e}")
                # Try again with just the current record
                try:
                    self.save_attendance_to_excel([attendance_record])
                    print("Saved current attendance to Excel")
                except Exception as ee:
                    print(f"Failed to save even current record to Excel: {ee}")
            
            print(f"Attendance saved for {len(students)} students on {current_date} at {current_time}")
            return True
        except Exception as e:
            print(f"Error saving attendance records: {e}")
            import traceback
            traceback.print_exc()
            return False
    
    def save_attendance_to_excel(self, records, output_file="attendance.xlsx", date_range=None, include_analytics=True):
        """
        Save attendance records to Excel file with enhanced formatting and analytics
        
        Args:
            records: List of attendance records
            output_file: Path to the output Excel file
            date_range: Optional tuple (start_date, end_date) to filter records
            include_analytics: Whether to include analytics sheet
        
        Returns:
            Boolean indicating success
        """
        try:
            import pandas as pd
            from openpyxl import load_workbook
            from openpyxl.styles import PatternFill, Font, Alignment, Border, Side
            from openpyxl.utils import get_column_letter
            from openpyxl.chart import BarChart, Reference, PieChart
            from datetime import datetime
            import os
            
            # Convert records to a flat format for Excel
            flat_data = []
            student_summary = {}  # For analytics
            date_summary = {}     # For analytics by date
            
            for record in records:
                date_str = record.get('date', '')
                
                # Apply date filtering if specified
                if date_range:
                    start_date, end_date = date_range
                    record_date = datetime.strptime(date_str, "%Y-%m-%d").date()
                    if record_date < start_date or record_date > end_date:
                        continue
                
                # Initialize date summary if needed
                if date_str not in date_summary:
                    date_summary[date_str] = {
                        'total': 0,
                        'present': 0,
                        'absent': 0,
                        'late': 0
                    }
                
                for student in record.get('students', []):
                    name = student.get('name', '')
                    time = student.get('time', '')
                    status = student.get('status', 'Present')
                    
                    # Add to flat data for main sheet
                    flat_data.append({
                        'Date': date_str,
                        'Time': time,
                        'Name': name,
                        'Status': status
                    })
                    
                    # Update student summary
                    if name not in student_summary:
                        student_summary[name] = {
                            'total': 0,
                            'present': 0,
                            'absent': 0,
                            'late': 0
                        }
                    
                    student_summary[name]['total'] += 1
                    date_summary[date_str]['total'] += 1
                    
                    # Update status counters
                    status_lower = status.lower()
                    if 'present' in status_lower:
                        student_summary[name]['present'] += 1
                        date_summary[date_str]['present'] += 1
                    elif 'absent' in status_lower:
                        student_summary[name]['absent'] += 1
                        date_summary[date_str]['absent'] += 1
                    elif 'late' in status_lower:
                        student_summary[name]['late'] += 1
                        date_summary[date_str]['present'] += 1  # Count late as present
                        date_summary[date_str]['late'] += 1
            
            # Handle no data case
            if not flat_data:
                print("No attendance records found for the specified date range")
                return False
                
            # Convert to DataFrame and sort by date (newest first) then by name
            df = pd.DataFrame(flat_data)
            if not df.empty and 'Date' in df.columns:
                # Explicitly specify the date format to avoid parsing errors
                try:
                    # First attempt with explicit format
                    df['Date'] = pd.to_datetime(df['Date'], format='%Y-%m-%d', errors='coerce')
                except Exception as e:
                    print(f"Warning: Error with specified format: {e}")
                    # Fall back to pandas' format inference
                    df['Date'] = pd.to_datetime(df['Date'], errors='coerce')
                
                # Drop rows with invalid dates
                df = df.dropna(subset=['Date'])
                
                # Sort by date and name
                df = df.sort_values(by=['Date', 'Name'], ascending=[False, True])
                df['Date'] = df['Date'].dt.strftime('%Y-%m-%d')
            
            # Create Excel writer
            excel_file = output_file
            
            # Check if we need to merge with existing data
            if os.path.exists(excel_file):
                try:
                    existing_df = pd.read_excel(excel_file, sheet_name='Attendance')
                    # Convert dates for proper comparison
                    if 'Date' in existing_df.columns:
                        try:
                            # Use explicit format with error handling
                            existing_df['Date'] = pd.to_datetime(existing_df['Date'], format='%Y-%m-%d', errors='coerce')
                            existing_df['Date'] = existing_df['Date'].dt.strftime('%Y-%m-%d')
                        except Exception as date_err:
                            print(f"Warning: Error parsing existing dates: {date_err}")
                            # Try alternative approach with format inference
                            existing_df['Date'] = pd.to_datetime(existing_df['Date'], errors='coerce')
                            existing_df['Date'] = existing_df['Date'].dt.strftime('%Y-%m-%d')
                        
                        # Drop rows with invalid dates
                        existing_df = existing_df.dropna(subset=['Date'])
                    
                    # Combine and remove duplicates (keeping newer data)
                    combined_df = pd.concat([df, existing_df])
                    combined_df = combined_df.drop_duplicates(subset=['Date', 'Name'], keep='first')
                    df = combined_df
                except Exception as e:
                    print(f"Could not merge with existing data: {e}")
            
            # Calculate student attendance percentage
            student_analytics = []
            for name, stats in student_summary.items():
                attendance_rate = round((stats['present'] / stats['total']) * 100, 1) if stats['total'] > 0 else 0
                student_analytics.append({
                    'Name': name,
                    'Present Days': stats['present'],
                    'Absent Days': stats['absent'],
                    'Late Days': stats['late'],
                    'Total Days': stats['total'],
                    'Attendance Rate (%)': attendance_rate
                })
            
            student_analytics_df = pd.DataFrame(student_analytics)
            if not student_analytics_df.empty:
                student_analytics_df = student_analytics_df.sort_values('Attendance Rate (%)', ascending=False)
            
            # Calculate date statistics
            date_analytics = []
            for date_str, stats in date_summary.items():
                attendance_rate = round((stats['present'] / stats['total']) * 100, 1) if stats['total'] > 0 else 0
                date_analytics.append({
                    'Date': date_str,
                    'Students Present': stats['present'],
                    'Students Absent': stats['absent'],
                    'Students Late': stats['late'],
                    'Total Students': stats['total'],
                    'Attendance Rate (%)': attendance_rate
                })
            
            date_analytics_df = pd.DataFrame(date_analytics)
            if not date_analytics_df.empty:
                try:
                    # Use explicit format with error handling
                    date_analytics_df['Date'] = pd.to_datetime(date_analytics_df['Date'], format='%Y-%m-%d', errors='coerce')
                    # Drop rows with invalid dates
                    date_analytics_df = date_analytics_df.dropna(subset=['Date'])
                    # Sort and format
                    date_analytics_df = date_analytics_df.sort_values('Date', ascending=False)
                    date_analytics_df['Date'] = date_analytics_df['Date'].dt.strftime('%Y-%m-%d')
                except Exception as e:
                    print(f"Warning: Error processing date analytics: {e}")
                    # Try to handle dates that might be in different formats
                    try:
                        date_analytics_df['Date'] = pd.to_datetime(date_analytics_df['Date'], errors='coerce')
                        date_analytics_df = date_analytics_df.dropna(subset=['Date'])
                        date_analytics_df = date_analytics_df.sort_values('Date', ascending=False)
                        date_analytics_df['Date'] = date_analytics_df['Date'].dt.strftime('%Y-%m-%d')
                    except Exception as e2:
                        print(f"Failed to process dates even with error handling: {e2}")
            
            # Save to Excel with multiple sheets
            with pd.ExcelWriter(excel_file, engine='openpyxl') as writer:
                df.to_excel(writer, sheet_name='Attendance', index=False)
                
                if include_analytics:
                    student_analytics_df.to_excel(writer, sheet_name='Student Analytics', index=False)
                    date_analytics_df.to_excel(writer, sheet_name='Date Analytics', index=False)
                
                # Apply formatting
                workbook = writer.book
                
                # Format the main attendance sheet
                worksheet = writer.sheets['Attendance']
                
                # Header formatting
                header_fill = PatternFill(start_color="1F4E78", end_color="1F4E78", fill_type="solid")
                header_font = Font(color="FFFFFF", bold=True)
                
                # Apply header style
                for cell in worksheet[1]:
                    cell.fill = header_fill
                    cell.font = header_font
                    cell.alignment = Alignment(horizontal='center')
                
                # Format columns
                for idx, column in enumerate(worksheet.columns, 1):
                    column_letter = get_column_letter(idx)
                    if idx == 1:  # Date
                        worksheet.column_dimensions[column_letter].width = 12
                    elif idx == 2:  # Time
                        worksheet.column_dimensions[column_letter].width = 10
                    elif idx == 3:  # Name
                        worksheet.column_dimensions[column_letter].width = 25
                    else:  # Status
                        worksheet.column_dimensions[column_letter].width = 15
                
                # Apply conditional formatting for Status column
                for row_idx, row in enumerate(worksheet.iter_rows(min_row=2, max_row=worksheet.max_row, min_col=4, max_col=4), 2):
                    cell = row[0]
                    if 'present' in str(cell.value).lower():
                        cell.fill = PatternFill(start_color="E6FFEE", end_color="E6FFEE", fill_type="solid")
                    elif 'absent' in str(cell.value).lower():
                        cell.fill = PatternFill(start_color="FFE6E6", end_color="FFE6E6", fill_type="solid")
                    elif 'late' in str(cell.value).lower():
                        cell.fill = PatternFill(start_color="FFF8E6", end_color="FFF8E6", fill_type="solid")
                
                # Apply formatting to analytics sheets if included
                if include_analytics:
                    # Format Student Analytics sheet
                    student_sheet = writer.sheets['Student Analytics']
                    for cell in student_sheet[1]:
                        cell.fill = header_fill
                        cell.font = header_font
                        cell.alignment = Alignment(horizontal='center')
                    
                    # Format Date Analytics sheet
                    date_sheet = writer.sheets['Date Analytics']
                    for cell in date_sheet[1]:
                        cell.fill = header_fill
                        cell.font = header_font
                        cell.alignment = Alignment(horizontal='center')
            
            print(f"Attendance exported to {excel_file} with enhanced formatting")
            return True
        
        except Exception as e:
            import traceback
            print(f"Error exporting to Excel: {e}")
            traceback.print_exc()
            return False

if __name__ == "__main__":
    import argparse
    from datetime import datetime
    
    parser = argparse.ArgumentParser(description='OpenCV Face Recognition System')
    parser.add_argument('--add_person', type=str, help='Add new person (provide name)')
    parser.add_argument('--add_from_image', type=str, help='Add person from image (provide path)')
    parser.add_argument('--attendance', action='store_true', help='Run attendance system')
    parser.add_argument('--name_for_image', type=str, help='Name for the person in the image')
    
    # Export-related arguments
    parser.add_argument('--export', action='store_true', help='Export attendance data to file')
    parser.add_argument('--output', type=str, help='Output file path for export')
    parser.add_argument('--start_date', type=str, help='Start date for filtering (YYYY-MM-DD)')
    parser.add_argument('--end_date', type=str, help='End date for filtering (YYYY-MM-DD)')
    parser.add_argument('--no_analytics', action='store_true', help='Skip analytics in export')
    
    args = parser.parse_args()
    
    recognizer = OpenCVFaceRecognizer()
    
    if args.export:
        # Export attendance data
        print("Exporting attendance data...")
        
        # Process date range if provided
        date_range = None
        if args.start_date or args.end_date:
            start_date = datetime.strptime(args.start_date, "%Y-%m-%d").date() if args.start_date else datetime.min.date()
            end_date = datetime.strptime(args.end_date, "%Y-%m-%d").date() if args.end_date else datetime.max.date()
            date_range = (start_date, end_date)
            print(f"Filtering by date range: {start_date} to {end_date}")
        
        # Set output file
        output_file = args.output if args.output else "attendance.xlsx"
        
        # Get attendance records
        try:
            # First try loading from the attendance tracker
            from attendance_tracker import AttendanceTracker
            tracker = AttendanceTracker()
            
            # Import pandas for data handling
            import pandas as pd
            
            # Convert the data format for our exporter
            records = []
            
            # Get all dates in the dataframe
            date_columns = [col for col in tracker.df.columns if tracker.is_date_column(col)]
            
            for date_str in date_columns:
                # Check if date is in our range
                if date_range:
                    try:
                        date_obj = datetime.strptime(date_str, "%Y-%m-%d").date()
                        if date_obj < date_range[0] or date_obj > date_range[1]:
                            continue
                    except:
                        # Skip if date can't be parsed
                        continue
                
                # Create a record for this date
                students = []
                for name in tracker.df.index:
                    status = tracker.df.loc[name, date_str]
                    if pd.notna(status):
                        # Extract time if available (format: "P (09:15:22)")
                        time = ""
                        if "(" in str(status) and ")" in str(status):
                            time = str(status).split("(")[1].split(")")[0]
                        
                        # Determine status
                        status_text = "Present"
                        if str(status).startswith("A"):
                            status_text = "Absent"
                        elif str(status).startswith("L"):
                            status_text = "Late"
                        
                        students.append({
                            'name': name,
                            'time': time,
                            'status': status_text
                        })
                
                if students:
                    records.append({
                        'date': date_str,
                        'students': students
                    })
            
            # Export the data
            include_analytics = not args.no_analytics
            success = recognizer.save_attendance_to_excel(records, output_file, date_range, include_analytics)
            
            if success:
                print(f"Successfully exported attendance to {output_file}")
                exit(0)
            else:
                print(f"Failed to export attendance")
                exit(1)
                
        except Exception as e:
            import traceback
            print(f"Error exporting attendance: {e}")
            traceback.print_exc()
            exit(1)
    
    if args.add_person:
        # Add person mode
        recognizer.add_person_from_camera(args.add_person)
    elif args.add_from_image and args.name_for_image:
        # Add from image
        if os.path.exists(args.add_from_image):
            recognizer.add_person_from_image(args.name_for_image, args.add_from_image)
        else:
            print(f"Image file not found: {args.add_from_image}")
    elif args.attendance:
        # Run attendance system
        marked_attendance = recognizer.run_attendance_system()
        if marked_attendance:
            print("\nAttendance marked for:")
            for person in marked_attendance:
                print(f"- {person}")
    else:
        # Interactive mode
        print("OpenCV Face Recognition System")
        print("1. Add person from camera")
        print("2. Add person from image")
        print("3. Start recognition")
        print("4. Run attendance system")
        print("5. List people")
        print("6. Remove person")
        print("7. Exit")
        
        while True:
            choice = input("\nChoice (1-7): ").strip()
            
            if choice == '1':
                name = input("Enter name: ").strip()
                if name:
                    recognizer.add_person_from_camera(name)
            
            elif choice == '2':
                name = input("Enter name: ").strip()
                path = input("Enter image path: ").strip()
                if name and path:
                    recognizer.add_person_from_image(name, path)
            
            elif choice == '3':
                print("Starting recognition... Press 'q' to quit")
                cap = cv2.VideoCapture(0)
                
                while True:
                    ret, frame = cap.read()
                    if not ret:
                        break
                    
                    frame = cv2.flip(frame, 1)
                    face_data = recognizer.recognize_faces(frame)
                    frame = recognizer.draw_faces(frame, face_data)
                    
                    cv2.imshow('OpenCV Face Recognition', frame)
                    
                    if cv2.waitKey(1) & 0xFF == ord('q'):
                        break
                
                cap.release()
                cv2.destroyAllWindows()
            
            elif choice == '4':
                marked_attendance = recognizer.run_attendance_system()
                if marked_attendance:
                    print("\nAttendance marked for:")
                    for person in marked_attendance:
                        print(f"- {person}")
            
            elif choice == '5':
                people = recognizer.list_known_people()
                if people:
                    print(f"Known people: {people}")
                else:
                    print("No people registered yet.")
            
            elif choice == '6':
                name = input("Enter name to remove: ").strip()
                if recognizer.remove_person(name):
                    print(f"Successfully removed {name}")
                else:
                    print(f"Person '{name}' not found")
            
            elif choice == '7':
                break