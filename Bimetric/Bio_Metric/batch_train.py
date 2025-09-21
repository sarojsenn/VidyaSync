#!/usr/bin/env python3
"""
Batch Training Script - Automatically train all people from their folders
This script will automatically add all people from the people/ directory
"""

import os
import sys
from pathlib import Path

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from face_recognizer import FaceRecognizer
    import cv2
except ImportError as e:
    print(f"Error importing required libraries: {e}")
    print("Make sure you're using the correct Python environment")
    sys.exit(1)

def batch_train_from_folders():
    """
    Automatically train the system using all images in people/ folders
    """
    people_dir = Path("people")
    
    if not people_dir.exists():
        print("Error: 'people' directory not found!")
        print("Please create a 'people' directory and organize photos in named folders")
        return
    
    recognizer = FaceRecognizer()
    
    # Get all person folders
    person_folders = [f for f in people_dir.iterdir() if f.is_dir()]
    
    if not person_folders:
        print("No person folders found in 'people' directory")
        return
    
    print("=" * 60)
    print("BATCH TRAINING - AUTO FACE RECOGNITION SETUP")
    print("=" * 60)
    print(f"Found {len(person_folders)} people to train:")
    
    for folder in person_folders:
        print(f"  - {folder.name}")
    
    print("\nStarting batch training...\n")
    
    total_success = 0
    total_failed = 0
    
    for person_folder in person_folders:
        person_name = person_folder.name
        print(f"Training {person_name}...")
        
        # Get all image files in this person's folder
        image_extensions = ['.jpg', '.jpeg', '.png', '.bmp']
        image_files = []
        
        for ext in image_extensions:
            image_files.extend(person_folder.glob(f"*{ext}"))
            image_files.extend(person_folder.glob(f"*{ext.upper()}"))
        
        if not image_files:
            print(f"  ❌ No images found for {person_name}")
            total_failed += 1
            continue
        
        print(f"  Found {len(image_files)} images for {person_name}")
        
        # Try to add the person using the first successful image
        person_added = False
        
        for img_file in image_files:
            try:
                print(f"    Trying: {img_file.name}")
                success = recognizer.add_person(person_name, str(img_file))
                
                if success:
                    print(f"  ✅ Successfully added {person_name}")
                    total_success += 1
                    person_added = True
                    break
                else:
                    print(f"    ⚠️  No face found in {img_file.name}")
                    
            except Exception as e:
                print(f"    💥 Error with {img_file.name}: {e}")
        
        if not person_added:
            print(f"  ❌ Failed to add {person_name} - no valid face found in any image")
            total_failed += 1
        
        print()  # Empty line for readability
    
    print("=" * 60)
    print("BATCH TRAINING COMPLETE!")
    print("=" * 60)
    print(f"✅ Successfully trained: {total_success} people")
    print(f"❌ Failed to train: {total_failed} people")
    
    if total_success > 0:
        print(f"\nKnown people in database:")
        people = recognizer.list_known_people()
        for i, person in enumerate(people, 1):
            print(f"  {i}. {person}")
        
        print(f"\nYou can now run: python main.py")
        print("To start the face recognition system!")
    else:
        print("\nNo people were successfully added.")
        print("Please check your images and try again.")

def main():
    print("Batch Face Recognition Training")
    print("This will automatically train all people from the 'people' folder")
    print()
    
    response = input("Do you want to proceed with batch training? (y/n): ").strip().lower()
    
    if response in ['y', 'yes']:
        batch_train_from_folders()
    else:
        print("Training cancelled.")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nTraining interrupted by user")
    except Exception as e:
        print(f"\nError: {e}")
        print("Make sure you're using the correct Python environment")