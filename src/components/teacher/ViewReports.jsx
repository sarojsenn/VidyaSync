import { useState } from 'react';
import biometricService from '../../services/biometricService';
import AlertBanner from '../common/AlertBanner';

/**
 * Component for teachers to view and export attendance reports
 */
const ViewReports = () => {
  // State for date filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [includeAnalytics, setIncludeAnalytics] = useState(true);
  const [exportFormat, setExportFormat] = useState('xlsx');
  
  // State for alert message
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  
  // State for loading state
  const [isExporting, setIsExporting] = useState(false);

  /**
   * Handle export button click
   */
  const handleExport = async () => {
    try {
      setIsExporting(true);
      setAlert({ show: false });
      
      // Validate date range if both are provided
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (start > end) {
          setAlert({
            show: true,
            type: 'error',
            message: 'Start date must be before end date'
          });
          setIsExporting(false);
          return;
        }
      }
      
      // Call the export service
      const result = await biometricService.exportAttendance({
        format: exportFormat,
        startDate: startDate || null,
        endDate: endDate || null,
        includeAnalytics
      });
      
      // Show success message
      setAlert({
        show: true,
        type: 'success',
        message: `Attendance exported successfully as ${result.filename}`
      });
    } catch (error) {
      console.error('Export error:', error);
      setAlert({
        show: true,
        type: 'error',
        message: error.message || 'Error exporting attendance data'
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
        Attendance Reports
      </h2>
      
      {alert.show && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ show: false })}
        />
      )}
      
      <div className="space-y-4 mb-6">
        <p className="text-gray-600 dark:text-gray-300">
          Export attendance data for your classes. You can filter by date range and choose the export format.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Start date filter */}
          <div>
            <label 
              htmlFor="startDate" 
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Start Date
            </label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
          
          {/* End date filter */}
          <div>
            <label 
              htmlFor="endDate" 
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              End Date
            </label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Export format */}
          <div>
            <label 
              htmlFor="exportFormat" 
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Export Format
            </label>
            <select
              id="exportFormat"
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="xlsx">Excel (XLSX)</option>
              <option value="csv">CSV</option>
            </select>
          </div>
          
          {/* Include analytics */}
          <div className="flex items-center h-full pt-6">
            <input
              type="checkbox"
              id="includeAnalytics"
              checked={includeAnalytics}
              onChange={(e) => setIncludeAnalytics(e.target.checked)}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded dark:border-gray-600 dark:bg-gray-700"
            />
            <label 
              htmlFor="includeAnalytics" 
              className="ml-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Include Analytics (Excel only)
            </label>
          </div>
        </div>
      </div>
      
      {/* Export button */}
      <button
        onClick={handleExport}
        disabled={isExporting}
        className="w-full md:w-auto px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isExporting ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Exporting...
          </span>
        ) : 'Export Attendance Data'}
      </button>
      
      {/* Usage tips */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-md">
        <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">Tips</h3>
        <ul className="mt-2 text-sm text-blue-700 dark:text-blue-400 list-disc pl-5 space-y-1">
          <li>Leave date fields empty to export all attendance data</li>
          <li>The Excel format includes color-coded status and visual charts</li>
          <li>CSV format is best for importing into other systems</li>
          <li>Analytics sheets include attendance rates and student statistics</li>
        </ul>
      </div>
    </div>
  );
};

export default ViewReports;
