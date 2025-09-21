#!/usr/bin/env python3
"""
OpenCV Face Recognition with Attendance Tracking
Enhanced version that includes Excel attendance logging
"""

import cv2
import numpy as np
import os
import pickle
from pathlib import Path
from datetime import datetime
from attendance_tracker import AttendanceTracker

class OpenCVAttendanceSystem:
    def __init__(self, encodings_file="opencv_face_data.pkl"):
        # Initialize OpenCV face recognizer
        self.face_recognizer = cv2.face.LBPHFaceRecognizer_create()
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        
        self.encodings_file = encodings_file
        self.known_face_names = []
        self.is_trained = False
        
        # Initialize attendance tracker
        self.attendance = AttendanceTracker()
        
        # Track recent recognitions to avoid spam
        self.recent_recognitions = {}
        self.recognition_cooldown = 30  # seconds
        
        self.load_data()
    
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
        print("Look at the camera and press SPACE to capture (need 20-30 samples)")
        print("Press 'q' to cancel")
        
        face_samples = []
        sample_count = 0
        target_samples = 25
        
        while sample_count < target_samples:
            ret, frame = cap.read()
            if not ret:
                break
            
            frame = cv2.flip(frame, 1)
            faces, gray = self.detect_faces(frame)
            
            # Draw rectangle around faces
            for (x, y, w, h) in faces:
                cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 0), 2)
                cv2.putText(frame, f"Samples: {sample_count}/{target_samples}", 
                           (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 0), 1)
            
            # Show instructions
            cv2.putText(frame, "Press SPACE to capture, Q to quit", 
                       (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            
            cv2.imshow('Capture Faces', frame)
            
            key = cv2.waitKey(1) & 0xFF
            if key == ord(' '):  # Space to capture
                if len(faces) > 0:
                    # Use the largest face
                    (x, y, w, h) = max(faces, key=lambda face: face[2] * face[3])
                    face_roi = gray[y:y+h, x:x+w]
                    face_roi = cv2.resize(face_roi, (100, 100))
                    face_samples.append(face_roi)
                    sample_count += 1
                    print(f"Captured sample {sample_count}/{target_samples}")
                else:
                    print("No face detected, try again")
            elif key == ord('q'):
                break
        
        cap.release()
        cv2.destroyAllWindows()
        
        if len(face_samples) > 0:
            self.train_recognizer(name, face_samples)
            return True
        return False
    
    def train_recognizer(self, name, face_samples):
        """
        Train the recognizer with face samples
        """
        person_id = len(self.known_face_names)
        self.known_face_names.append(name)
        
        # Prepare training data
        all_faces = face_samples
        all_labels = [person_id] * len(face_samples)
        
        # Load existing training data if available
        if self.is_trained:
            # For LBPH, we need to retrain with all data
            # In a production system, you'd store all training data
            pass
        
        # Train the recognizer
        if not self.is_trained:
            self.face_recognizer.train(all_faces, np.array(all_labels))
            self.is_trained = True
        else:
            # Update with new data
            self.face_recognizer.update(all_faces, np.array(all_labels))
        
        self.save_data()
        print(f"Successfully trained recognizer for {name} with {len(face_samples)} samples")
    
    def add_person_from_images_folder(self, name, folder_path):
        """
        Add person from images in a folder (like the people directory)
        """
        if not os.path.exists(folder_path):
            print(f"Folder not found: {folder_path}")
            return False
        
        image_extensions = ['.jpg', '.jpeg', '.png', '.bmp']
        face_samples = []
        
        for filename in os.listdir(folder_path):
            if any(filename.lower().endswith(ext) for ext in image_extensions):
                image_path = os.path.join(folder_path, filename)
                image = cv2.imread(image_path)
                
                if image is not None:
                    faces, gray = self.detect_faces(image)
                    
                    if len(faces) > 0:
                        # Use the largest face
                        (x, y, w, h) = max(faces, key=lambda face: face[2] * face[3])
                        face_roi = gray[y:y+h, x:x+w]
                        face_roi = cv2.resize(face_roi, (100, 100))
                        face_samples.append(face_roi)
                        print(f"Processed {filename}")
        
        if len(face_samples) > 0:
            self.train_recognizer(name, face_samples)
            print(f"Successfully added {name} with {len(face_samples)} samples from folder")
            return True
        else:
            print(f"No valid face images found in {folder_path}")
            return False
    
    def recognize_faces(self, frame):
        """
        Recognize faces in frame and update attendance
        """
        if not self.is_trained:
            return []
        
        faces, gray = self.detect_faces(frame)
        face_data = []
        current_time = datetime.now()
        
        for (x, y, w, h) in faces:
            face_roi = gray[y:y+h, x:x+w]
            face_roi = cv2.resize(face_roi, (100, 100))
            
            # Predict
            person_id, confidence = self.face_recognizer.predict(face_roi)
            
            # Lower confidence = better match (distance-based)
            if confidence < 80 and person_id < len(self.known_face_names):
                name = self.known_face_names[person_id]
                confidence_percent = max(0, 100 - confidence)
                
                # Check if we should mark attendance
                if self.should_mark_attendance(name, current_time):
                    if self.attendance.mark_attendance(name):
                        self.recent_recognitions[name] = current_time
                        print(f"✅ Attendance marked for {name}")
            else:
                name = "Unknown"
                confidence_percent = 0
            
            face_data.append((name, (x, y, w, h), confidence_percent))
        
        return face_data
    
    def should_mark_attendance(self, name, current_time):
        """
        Check if enough time has passed since last recognition
        """
        if name in self.recent_recognitions:
            time_diff = (current_time - self.recent_recognitions[name]).total_seconds()
            return time_diff > self.recognition_cooldown
        return True
    
    def draw_faces(self, frame, face_data):
        """
        Draw rectangles and names on detected faces
        """
        for name, (x, y, w, h), confidence in face_data:
            color = (0, 255, 0) if name != "Unknown" else (0, 0, 255)
            cv2.rectangle(frame, (x, y), (x+w, y+h), color, 2)
            
            # Draw label
            label = f"{name} ({confidence:.0f}%)" if name != "Unknown" else name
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
    
    def list_known_people(self):
        """
        List all known people
        """
        return self.known_face_names
    
    def remove_person(self, name):
        """
        Remove a person (simplified - would need full retraining in practice)
        """
        if name in self.known_face_names:
            self.known_face_names.remove(name)
            self.save_data()
            print(f"Removed {name} (Note: Model should be retrained)")
        else:
            print(f"Person {name} not found")


def main():
    system = OpenCVAttendanceSystem()
    
    print("OpenCV Face Recognition with Attendance System")
    print("1. Add person from camera")
    print("2. Start attendance recognition")
    print("3. List known people")
    print("4. View today's attendance")
    print("5. Remove person")
    print("6. Exit")
    
    while True:
        choice = input("\nChoice (1-6): ").strip()
        
        if choice == '1':
            name = input("Enter name: ").strip()
            if name:
                system.add_person_from_camera(name)
        
        elif choice == '2':
            print("Starting attendance recognition... Press 'q' to quit")
            print("Attendance will be automatically logged to attendance.xlsx")
            cap = cv2.VideoCapture(0)
            
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                
                frame = cv2.flip(frame, 1)
                face_data = system.recognize_faces(frame)
                frame = system.draw_faces(frame, face_data)
                
                # Show attendance info
                cv2.putText(frame, "Attendance System Active", 
                           (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
                cv2.putText(frame, "Press 'q' to quit", 
                           (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
                
                cv2.imshow('Attendance System', frame)
                
                if cv2.waitKey(1) & 0xFF == ord('q'):
                    break
            
            cap.release()
            cv2.destroyAllWindows()
        
        elif choice == '3':
            people = system.list_known_people()
            print(f"Known people ({len(people)}): {people}")
        
        elif choice == '4':
            today_attendance = system.attendance.get_today_attendance()
            print("Today's Attendance:")
            if today_attendance:
                for person, status in today_attendance.items():
                    print(f"  {person}: {status}")
            else:
                print("  No attendance recorded today")
        
        elif choice == '5':
            name = input("Enter name to remove: ").strip()
            system.remove_person(name)
        
        elif choice == '6':
            break
        
        else:
            print("Invalid choice. Please select 1-6.")


if __name__ == "__main__":
    main()