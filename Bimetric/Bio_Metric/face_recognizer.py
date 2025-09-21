import face_recognition
import cv2
import numpy as np
import os
import pickle
from pathlib import Path

class FaceRecognizer:
    def __init__(self, encodings_file="face_encodings.pkl"):
        self.known_face_encodings = []
        self.known_face_names = []
        self.encodings_file = encodings_file
        self.load_encodings()
    
    def add_person(self, name, image_path):
        """
        Add a new person to the recognition system
        """
        # Load the image
        image = face_recognition.load_image_file(image_path)
        
        # Get face encodings
        face_encodings = face_recognition.face_encodings(image)
        
        if len(face_encodings) > 0:
            # Use the first face found
            encoding = face_encodings[0]
            
            # Check if person already exists
            if name in self.known_face_names:
                # Update existing encoding
                index = self.known_face_names.index(name)
                self.known_face_encodings[index] = encoding
                print(f"Updated encoding for {name}")
            else:
                # Add new person
                self.known_face_encodings.append(encoding)
                self.known_face_names.append(name)
                print(f"Added {name} to the database")
            
            self.save_encodings()
            return True
        else:
            print(f"No face found in {image_path}")
            return False
    
    def add_person_from_camera(self, name):
        """
        Capture a person's face from camera and add to database
        """
        cap = cv2.VideoCapture(0)
        print(f"Position your face in the camera and press SPACE to capture for {name}")
        print("Press 'q' to cancel")
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Display the frame
            cv2.imshow(f'Capture face for {name}', frame)
            
            key = cv2.waitKey(1) & 0xFF
            if key == ord(' '):  # Space bar to capture
                # Convert BGR to RGB
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                
                # Find face encodings
                face_encodings = face_recognition.face_encodings(rgb_frame)
                
                if len(face_encodings) > 0:
                    encoding = face_encodings[0]
                    
                    # Check if person already exists
                    if name in self.known_face_names:
                        index = self.known_face_names.index(name)
                        self.known_face_encodings[index] = encoding
                        print(f"Updated encoding for {name}")
                    else:
                        self.known_face_encodings.append(encoding)
                        self.known_face_names.append(name)
                        print(f"Added {name} to the database")
                    
                    self.save_encodings()
                    break
                else:
                    print("No face detected. Try again.")
            
            elif key == ord('q'):
                print("Cancelled")
                break
        
        cap.release()
        cv2.destroyAllWindows()
    
    def recognize_faces(self, frame):
        """
        Recognize faces in a frame
        Returns: list of (name, location) tuples
        """
        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Find all faces in the frame
        face_locations = face_recognition.face_locations(rgb_frame)
        face_encodings = face_recognition.face_encodings(rgb_frame, face_locations)
        
        face_names = []
        for face_encoding in face_encodings:
            # See if the face is a match for known faces
            matches = face_recognition.compare_faces(self.known_face_encodings, face_encoding)
            name = "Unknown"
            
            # Use the known face with the smallest distance to the new face
            face_distances = face_recognition.face_distance(self.known_face_encodings, face_encoding)
            
            if len(face_distances) > 0:
                best_match_index = np.argmin(face_distances)
                if matches[best_match_index] and face_distances[best_match_index] < 0.6:
                    name = self.known_face_names[best_match_index]
            
            face_names.append(name)
        
        return list(zip(face_names, face_locations))
    
    def draw_faces(self, frame, face_data):
        """
        Draw rectangles and names on detected faces
        """
        for name, (top, right, bottom, left) in face_data:
            # Draw rectangle around face
            color = (0, 255, 0) if name != "Unknown" else (0, 0, 255)
            cv2.rectangle(frame, (left, top), (right, bottom), color, 2)
            
            # Draw label with name
            cv2.rectangle(frame, (left, bottom - 35), (right, bottom), color, cv2.FILLED)
            font = cv2.FONT_HERSHEY_DUPLEX
            cv2.putText(frame, name, (left + 6, bottom - 6), font, 0.6, (255, 255, 255), 1)
        
        return frame
    
    def save_encodings(self):
        """
        Save face encodings to file
        """
        data = {
            'encodings': self.known_face_encodings,
            'names': self.known_face_names
        }
        with open(self.encodings_file, 'wb') as f:
            pickle.dump(data, f)
        print(f"Encodings saved to {self.encodings_file}")
    
    def load_encodings(self):
        """
        Load face encodings from file
        """
        if os.path.exists(self.encodings_file):
            try:
                with open(self.encodings_file, 'rb') as f:
                    data = pickle.load(f)
                    self.known_face_encodings = data['encodings']
                    self.known_face_names = data['names']
                print(f"Loaded {len(self.known_face_names)} face encodings")
                print(f"Known people: {', '.join(self.known_face_names)}")
            except Exception as e:
                print(f"Error loading encodings: {e}")
                self.known_face_encodings = []
                self.known_face_names = []
        else:
            print("No existing encodings file found. Starting fresh.")
    
    def list_known_people(self):
        """
        List all known people in the database
        """
        return self.known_face_names.copy()
    
    def remove_person(self, name):
        """
        Remove a person from the database
        """
        if name in self.known_face_names:
            index = self.known_face_names.index(name)
            del self.known_face_encodings[index]
            del self.known_face_names[index]
            self.save_encodings()
            print(f"Removed {name} from database")
            return True
        else:
            print(f"{name} not found in database")
            return False

if __name__ == "__main__":
    # Test the face recognizer
    recognizer = FaceRecognizer()
    
    # Example usage
    print("Face Recognition System")
    print("Commands:")
    print("1. Add person from camera")
    print("2. Start recognition")
    print("3. List known people")
    print("4. Remove person")
    print("5. Quit")
    
    while True:
        choice = input("\nEnter choice (1-5): ").strip()
        
        if choice == '1':
            name = input("Enter person's name: ").strip()
            if name:
                recognizer.add_person_from_camera(name)
        
        elif choice == '2':
            print("Starting face recognition... Press 'q' to quit")
            cap = cv2.VideoCapture(0)
            
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                
                face_data = recognizer.recognize_faces(frame)
                frame_with_faces = recognizer.draw_faces(frame, face_data)
                
                cv2.imshow('Face Recognition', frame_with_faces)
                
                if cv2.waitKey(1) & 0xFF == ord('q'):
                    break
            
            cap.release()
            cv2.destroyAllWindows()
        
        elif choice == '3':
            people = recognizer.list_known_people()
            if people:
                print(f"Known people: {', '.join(people)}")
            else:
                print("No people in database")
        
        elif choice == '4':
            name = input("Enter person's name to remove: ").strip()
            if name:
                recognizer.remove_person(name)
        
        elif choice == '5':
            break
        
        else:
            print("Invalid choice")