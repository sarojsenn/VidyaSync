#!/usr/bin/env python3
"""
Add Historical Attendance Data
This script adds past attendance records to your existing attendance.xlsx file
"""

import sys
import os
import pandas as pd
from datetime import datetime, timedelta

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def add_historical_data():
    """
    Add historical attendance data to existing Excel file
    """
    excel_file = "attendance.xlsx"
    
    print("📊 ADDING HISTORICAL ATTENDANCE DATA...")
    print("=" * 50)
    
    # Load existing attendance file
    try:
        df = pd.read_excel(excel_file, index_col=0)
        print("✅ Loaded existing attendance file")
        print("Current data:")
        print(df)
        print()
    except Exception as e:
        print(f"Error loading file: {e}")
        return
    
    people = ["Aadarsh", "Anudip", "Kaustav", "Saroj"]
    
    # Add historical data for past 10 days
    print("Adding historical data for past 10 days...")
    
    for days_ago in range(10, 0, -1):
        date_obj = datetime.now() - timedelta(days=days_ago)
        date_str = date_obj.strftime("%Y-%m-%d")
        
        print(f"  Adding data for {date_str}...")
        
        # Create realistic attendance patterns
        for i, person in enumerate(people):
            # Make sure person exists in DataFrame
            if person not in df.index:
                df.loc[person] = None
            
            # Create varied attendance (not everyone present every day)
            attendance_probability = [0.8, 0.9, 0.7, 0.85]  # Different attendance rates
            
            if (days_ago + i) % 3 != 0 and hash(person + date_str) % 10 < attendance_probability[i] * 10:
                # Generate realistic times
                hour = 8 + (i % 3)  # 8-10 AM range
                minute = 15 + (i * 7) % 45
                second = (i * 13) % 60
                
                time_str = f"{hour:02d}:{minute:02d}:{second:02d}"
                df.loc[person, date_str] = f"P ({time_str})"
    
    # Sort columns by date (most recent first)
    date_columns = [col for col in df.columns if col != df.index.name]
    date_columns.sort(reverse=True)
    df = df.reindex(columns=date_columns)
    
    # Save updated file
    try:
        with pd.ExcelWriter(excel_file, engine='openpyxl') as writer:
            df.to_excel(writer, sheet_name='Attendance', index=True)
            
            # Auto-adjust column widths
            workbook = writer.book
            worksheet = writer.sheets['Attendance']
            
            for column in worksheet.columns:
                max_length = 0
                column_letter = column[0].column_letter
                
                for cell in column:
                    try:
                        if len(str(cell.value)) > max_length:
                            max_length = len(str(cell.value))
                    except:
                        pass
                
                adjusted_width = min(max_length + 2, 15)
                worksheet.column_dimensions[column_letter].width = adjusted_width
        
        print(f"\n✅ Successfully updated {excel_file} with historical data!")
        
        # Show final result
        final_df = pd.read_excel(excel_file, index_col=0)
        print("\n📊 FINAL ATTENDANCE DATA:")
        print("=" * 80)
        print(final_df)
        
        # Show statistics
        print("\n📈 ATTENDANCE STATISTICS:")
        print("=" * 50)
        for person in final_df.index:
            total_days = len(final_df.columns)
            present_days = sum(1 for val in final_df.loc[person] if pd.notna(val) and str(val).startswith('P'))
            percentage = (present_days / total_days) * 100 if total_days > 0 else 0
            print(f"{person:10}: {present_days:2d}/{total_days:2d} days ({percentage:5.1f}%)")
            
    except Exception as e:
        print(f"Error saving file: {e}")
        print("Make sure the Excel file is not open in another program")

if __name__ == "__main__":
    try:
        add_historical_data()
        print(f"\n🎉 Historical data added successfully!")
        print("Now when you run the face recognition system, new attendance will be added to this history!")
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()