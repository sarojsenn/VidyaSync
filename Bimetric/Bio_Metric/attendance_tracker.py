import pandas as pd
import os
from datetime import datetime, date
import numpy as np

class AttendanceTracker:
    def __init__(self, excel_file="attendance.xlsx"):
        self.excel_file = excel_file
        self.attendance_data = {}
        self.today = date.today()
        self.load_or_create_excel()
        
        # Track who has been marked present today (to avoid duplicates)
        self.marked_today = set()
    
    def load_or_create_excel(self):
        """
        Load existing Excel file or create a new one
        """
        try:
            if os.path.exists(self.excel_file):
                # Load existing file
                self.df = pd.read_excel(self.excel_file, index_col=0)
                print(f"Loaded existing attendance file: {self.excel_file}")
            else:
                # Create new file with basic structure
                self.df = pd.DataFrame()
                print(f"Created new attendance file: {self.excel_file}")
            
        except Exception as e:
            print(f"Error loading Excel file: {e}")
            # Create empty DataFrame as fallback
            self.df = pd.DataFrame()
    
    def mark_attendance(self, name):
        """
        Mark attendance for a person
        Returns True if successfully marked, False if already marked today
        """
        if name == "Unknown":
            return False
        
        # Check if already marked today
        if name in self.marked_today:
            return False
        
        current_time = datetime.now()
        date_str = current_time.strftime("%Y-%m-%d")
        time_str = current_time.strftime("%H:%M:%S")
        
        # Add person to today's marked list
        self.marked_today.add(name)
        
        try:
            # Ensure the person exists as a row
            if name not in self.df.index:
                # Add new person row
                new_row = pd.Series(dtype=object, name=name)
                self.df = pd.concat([self.df, new_row.to_frame().T])
            
            # Mark attendance for today
            self.df.loc[name, date_str] = f"P ({time_str})"
            
            # Save to Excel
            self.save_to_excel()
            
            print(f"✅ Attendance marked for {name} at {time_str}")
            return True
            
        except Exception as e:
            print(f"Error marking attendance for {name}: {e}")
            return False
    
    def save_to_excel(self):
        """
        Save the DataFrame to Excel file while preserving ALL historical records
        """
        try:
            # ALWAYS preserve existing data by reloading from file first
            if os.path.exists(self.excel_file):
                try:
                    existing_df = pd.read_excel(self.excel_file, index_col=0)
                    # Merge with existing data, keeping all old records
                    self.df = self.df.combine_first(existing_df)
                except:
                    pass  # If file is corrupted, continue with current data
            
            # Sort columns by date (most recent first)
            date_columns = [col for col in self.df.columns if self.is_date_column(col)]
            other_columns = [col for col in self.df.columns if not self.is_date_column(col)]
            date_columns.sort(reverse=True)
            
            # Reorder columns
            ordered_columns = other_columns + date_columns
            if ordered_columns:
                self.df = self.df.reindex(columns=[col for col in ordered_columns if col in self.df.columns])
            
            # Save to Excel with formatting
            with pd.ExcelWriter(self.excel_file, engine='openpyxl') as writer:
                self.df.to_excel(writer, sheet_name='Attendance', index=True)
                
                # Get the workbook and worksheet
                workbook = writer.book
                worksheet = writer.sheets['Attendance']
                
                # Auto-adjust column widths
                for column in worksheet.columns:
                    max_length = 0
                    column_letter = column[0].column_letter
                    
                    for cell in column:
                        try:
                            if len(str(cell.value)) > max_length:
                                max_length = len(str(cell.value))
                        except:
                            pass
                    
                    adjusted_width = min(max_length + 2, 20)
                    worksheet.column_dimensions[column_letter].width = adjusted_width
            
            print(f"Attendance saved to {self.excel_file}")
            
        except Exception as e:
            print(f"Error saving to Excel: {e}")
    
    def is_date_column(self, column_name):
        """
        Check if a column name represents a date
        """
        try:
            datetime.strptime(str(column_name), "%Y-%m-%d")
            return True
        except:
            return False
    
    def get_today_attendance(self):
        """
        Get today's attendance summary
        """
        date_str = self.today.strftime("%Y-%m-%d")
        
        if date_str not in self.df.columns:
            return {}
        
        attendance = {}
        for person in self.df.index:
            status = self.df.loc[person, date_str]
            if pd.notna(status):
                attendance[person] = status
        
        return attendance
    
    def add_manual_attendance(self, name, status="P", custom_time=None):
        """
        Manually add attendance (for corrections or missed entries)
        """
        if custom_time:
            date_str = custom_time.strftime("%Y-%m-%d")
            time_str = custom_time.strftime("%H:%M:%S")
        else:
            current_time = datetime.now()
            date_str = current_time.strftime("%Y-%m-%d")
            time_str = current_time.strftime("%H:%M:%S")
        
        try:
            # Ensure the person exists as a row
            if name not in self.df.index:
                new_row = pd.Series(dtype=object, name=name)
                self.df = pd.concat([self.df, new_row.to_frame().T])
            
            # Mark attendance
            if status == "P":
                self.df.loc[name, date_str] = f"P ({time_str})"
            else:
                self.df.loc[name, date_str] = status
            
            self.save_to_excel()
            print(f"Manual attendance added for {name}: {status}")
            
        except Exception as e:
            print(f"Error adding manual attendance: {e}")
    
    def get_attendance_summary(self, days=7):
        """
        Get attendance summary for the last N days
        """
        summary = {}
        
        for person in self.df.index:
            present_days = 0
            total_days = 0
            
            # Check last N days
            for i in range(days):
                check_date = date.today() - pd.Timedelta(days=i)
                date_str = check_date.strftime("%Y-%m-%d")
                
                if date_str in self.df.columns:
                    total_days += 1
                    status = self.df.loc[person, date_str]
                    if pd.notna(status) and status.startswith('P'):
                        present_days += 1
            
            if total_days > 0:
                percentage = (present_days / total_days) * 100
                summary[person] = {
                    'present': present_days,
                    'total': total_days,
                    'percentage': round(percentage, 1)
                }
        
        return summary

if __name__ == "__main__":
    # Test the attendance tracker
    tracker = AttendanceTracker()
    
    # Example usage
    print("Testing Attendance Tracker...")
    
    # Mark some attendance
    tracker.mark_attendance("John")
    tracker.mark_attendance("Sarah")
    
    # Show today's attendance
    today_attendance = tracker.get_today_attendance()
    print(f"Today's attendance: {today_attendance}")
    
    # Show summary
    summary = tracker.get_attendance_summary()
    print(f"Attendance summary: {summary}")