#!/usr/bin/env python3
"""
Training Script for Face Recognition System
This script helps you add people to your face recognition database
"""

import os
import sys
from pathlib import Path

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from face_recognizer import FaceRecognizer
except ImportError:
    print("Error: face_recognition library not installed.")
    print("Please install required packages:")
    print("pip install -r requirements.txt")
    sys.exit(1)

def main():
    print("=" * 50)
    print("Face Recognition Training System")
    print("=" * 50)
    
    recognizer = FaceRecognizer()
    
    while True:
        print("\nOptions:")
        print("1. Add person from camera")
        print("2. Add person from image file")
        print("3. List known people")
        print("4. Remove person")
        print("5. Exit")
        
        choice = input("\nEnter your choice (1-5): ").strip()
        
        if choice == '1':
            name = input("Enter person's name: ").strip()
            if name:
                recognizer.add_person_from_camera(name)
            else:
                print("Please enter a valid name")
        
        elif choice == '2':
            name = input("Enter person's name: ").strip()
            image_path = input("Enter path to image file: ").strip()
            
            if name and image_path:
                if os.path.exists(image_path):
                    success = recognizer.add_person(name, image_path)
                    if success:
                        print(f"Successfully added {name}")
                    else:
                        print(f"Failed to add {name}")
                else:
                    print("Image file not found")
            else:
                print("Please enter valid name and image path")
        
        elif choice == '3':
            people = recognizer.list_known_people()
            if people:
                print(f"\nKnown people ({len(people)}):")
                for i, person in enumerate(people, 1):
                    print(f"  {i}. {person}")
            else:
                print("\nNo people in database yet")
        
        elif choice == '4':
            people = recognizer.list_known_people()
            if people:
                print(f"\nKnown people:")
                for i, person in enumerate(people, 1):
                    print(f"  {i}. {person}")
                
                name = input("\nEnter person's name to remove: ").strip()
                if name:
                    recognizer.remove_person(name)
            else:
                print("\nNo people in database to remove")
        
        elif choice == '5':
            print("Goodbye!")
            break
        
        else:
            print("Invalid choice. Please enter 1-5")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nProgram interrupted by user")
    except Exception as e:
        print(f"\nError: {e}")
        print("Make sure you have installed all required packages:")
        print("pip install -r requirements.txt")