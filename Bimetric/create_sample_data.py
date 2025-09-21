import os
import sys
import csv
import json
import random
from datetime import datetime, timedelta

# Path to store attendance records
current_dir = os.path.dirname(os.path.abspath(__file__))
attendance_file = os.path.join(current_dir, "attendance_records.json")

# Sample student names
STUDENT_NAMES = [
    "Aadarsh Kumar", "Anudip Das", "Soumava Das", "Kaustav Biswas", 
    "Saroj Sen", "Rohan Sharma", "Priya Patel", "Anil Singh", 
    "Neha Gupta", "Vikram Verma", "Pooja Reddy", "Arjun Kumar"
]

def ensure_people_directory():
    """Ensure the people directory exists with sample data"""
    people_dir = os.path.join(current_dir, "Bio_Metric", "people")
    os.makedirs(people_dir, exist_ok=True)
    
    # Create sample student directories if they don't exist
    for student in STUDENT_NAMES[:5]:  # Use first 5 students as registered
        student_dir = os.path.join(people_dir, student)
        os.makedirs(student_dir, exist_ok=True)
        
        # Create a dummy file to make sure the directory isn't empty
        with open(os.path.join(student_dir, "registered.txt"), "w") as f:
            f.write(f"Student registered on {datetime.now().strftime('%Y-%m-%d')}")

def generate_sample_attendance_records():
    """Generate some sample attendance records for testing"""
    records = []
    
    # Generate records for the past 5 days
    for day_offset in range(5, 0, -1):
        # Calculate date
        record_date = (datetime.now() - timedelta(days=day_offset)).strftime("%Y-%m-%d %H:%M:%S")
        
        # Create a record for this date
        record = {
            "date": record_date,
            "students": []
        }
        
        # Add random students as present
        present_students = random.sample(STUDENT_NAMES[:5], random.randint(3, 5))
        base_time = datetime.strptime(record_date, "%Y-%m-%d %H:%M:%S")
        
        for student in present_students:
            # Add random offset minutes for arrival time
            arrival_offset = random.randint(0, 30)
            arrival_time = (base_time + timedelta(minutes=arrival_offset)).strftime("%H:%M:%S")
            
            record["students"].append({
                "name": student,
                "time": arrival_time,
                "confidence": random.uniform(0.85, 0.99)
            })
        
        records.append(record)
    
    # Save records
    with open(attendance_file, "w") as f:
        json.dump(records, f, indent=2)
    
    print(f"Generated sample attendance records for {len(records)} days")

if __name__ == "__main__":
    print("Creating sample data for VidyaSync Biometric API...")
    
    # Make sure we have the people directory
    ensure_people_directory()
    
    # Generate sample attendance records
    generate_sample_attendance_records()
    
    print("Done! Sample data created successfully.")
    print(f"Sample data location: {current_dir}")
    print(f"Attendance records: {attendance_file}")
    print(f"People directory: {os.path.join(current_dir, 'Bio_Metric', 'people')}")