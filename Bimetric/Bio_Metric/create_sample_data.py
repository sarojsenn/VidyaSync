#!/usr/bin/env python3
"""
Demo script to show historical attendance preservation
This creates sample historical data to demonstrate the system keeps old records
"""

import sys
import os
from datetime import datetime, timedelta
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from attendance_tracker import AttendanceTracker

def create_sample_historical_data():
    """
    Create sample historical attendance data to demonstrate record preservation
    """
    print("Creating sample historical attendance data...")
    
    tracker = AttendanceTracker()
    
    # Create attendance for the past 7 days
    people = ["Aadarsh", "Anudip", "Kaustav", "Saroj"]
    
    for days_ago in range(7, 0, -1):  # 7 days ago to yesterday
        date_to_mark = datetime.now() - timedelta(days=days_ago)
        
        print(f"Creating attendance for {date_to_mark.strftime('%Y-%m-%d')}...")
        
        # Randomly mark attendance for some people each day
        for i, person in enumerate(people):
            # Create varied attendance pattern
            if (days_ago + i) % 3 != 0:  # Skip some days for realistic pattern
                # Create different times
                hour = 9 + (i * 2) % 6  # Vary arrival times
                minute = 15 + (i * 10)
                specific_time = date_to_mark.replace(hour=hour, minute=minute, second=0)
                
                tracker.add_manual_attendance(person, "P", specific_time)
        
        print(f"  ✅ Added attendance for {date_to_mark.strftime('%Y-%m-%d')}")
    
    print("\n" + "="*60)
    print("HISTORICAL DATA CREATED!")
    print("="*60)
    
    # Show the historical data
    print("📊 7-Day Attendance Summary:")
    summary = tracker.get_attendance_summary(7)
    if summary:
        for person, stats in summary.items():
            print(f"   {person}: {stats['present']}/{stats['total']} days ({stats['percentage']}%)")
    
    print(f"\n📋 Check your attendance.xlsx file - it now contains 7 days of historical data!")
    print("When you run the face recognition system, TODAY'S attendance will be ADDED to this history.")
    print("Old records will NEVER be deleted or overwritten!")

if __name__ == "__main__":
    try:
        create_sample_historical_data()
    except Exception as e:
        print(f"Error: {e}")
        print("Make sure pandas and openpyxl are installed")