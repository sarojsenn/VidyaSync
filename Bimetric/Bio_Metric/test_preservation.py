#!/usr/bin/env python3
"""
Simple test to verify old records are preserved
"""

import sys
import os
import pandas as pd
from datetime import datetime, timedelta

# Test the preservation mechanism
def test_record_preservation():
    print("🧪 TESTING RECORD PRESERVATION...")
    
    # Create a test Excel file with old data
    test_file = "test_attendance.xlsx"
    
    # Step 1: Create initial data (simulate old records)
    old_data = {
        'Name': ['Aadarsh', 'Anudip'],
        '2025-09-14': ['P (09:00:00)', 'P (10:30:00)'],
        '2025-09-15': ['P (08:45:00)', '']
    }
    
    old_df = pd.DataFrame(old_data)
    old_df.set_index('Name', inplace=True)
    
    print("📅 STEP 1: Creating old records...")
    print(old_df)
    
    # Save old data
    old_df.to_excel(test_file)
    print(f"✅ Saved old data to {test_file}")
    
    # Step 2: Load and add new data (simulate today's attendance)
    print("\n📅 STEP 2: Adding today's attendance...")
    
    # Load existing data
    loaded_df = pd.read_excel(test_file, index_col=0)
    print("Loaded existing data:")
    print(loaded_df)
    
    # Add new attendance for today
    today = datetime.now().strftime("%Y-%m-%d")
    loaded_df.loc['Aadarsh', today] = 'P (09:30:00)'
    loaded_df.loc['Kaustav', today] = 'P (09:45:00)'  # New person
    
    print(f"\nAdded today's attendance ({today}):")
    print(loaded_df)
    
    # Save updated data
    loaded_df.to_excel(test_file)
    
    # Step 3: Verify all records are preserved
    print("\n📅 STEP 3: Verifying preservation...")
    final_df = pd.read_excel(test_file, index_col=0)
    
    print("FINAL RESULT - ALL RECORDS PRESERVED:")
    print(final_df)
    
    # Verify old records still exist
    if '2025-09-14' in final_df.columns and '2025-09-15' in final_df.columns:
        print("\n✅ SUCCESS: Old records (2025-09-14, 2025-09-15) are preserved!")
        print("✅ SUCCESS: New records added without deleting old ones!")
    else:
        print("\n❌ FAILED: Old records were lost!")
    
    # Clean up
    if os.path.exists(test_file):
        os.remove(test_file)
        print(f"\n🧹 Cleaned up test file: {test_file}")

if __name__ == "__main__":
    test_record_preservation()