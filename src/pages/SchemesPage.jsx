import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import SectionSelector from '../components/common/SectionSelector';
import AlertBanner from '../components/common/AlertBanner';

const SchemesPage = () => {
  const [currentSection, setCurrentSection] = useState('Available Schemes');
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);
  const { user } = useAuth();
  
  const sections = [
    'Available Schemes',
    'Applied Schemes',
    'Eligibility Check'
  ];

  // Sample scheme data
  const schemeData = {
    'Available Schemes': [
      {
        id: 1,
        name: 'Kanyashree Prakalpa (K1)',
        provider: 'Government of West Bengal',
        amount: '₹1,000 per annum',
        eligibility: 'Girls aged 13-18 years, annual family income below ₹1.20 lakh',
        deadline: '2025-12-31',
        description: 'Annual scholarship for unmarried girls to reduce school dropout and prevent child marriage.',
        status: 'Open'
      },
      {
        id: 2,
        name: 'Kanyashree Prakalpa (K2)',
        provider: 'Government of West Bengal',
        amount: '₹25,000 one-time',
        eligibility: 'Girls aged 18-19 years pursuing education, annual family income below ₹1.20 lakh',
        deadline: '2025-12-31',
        description: 'One-time grant to encourage girls to continue education and avoid early marriage.',
        status: 'Open'
      },
      {
        id: 3,
        name: 'Student Credit Card',
        provider: 'West Bengal Higher Education Department',
        amount: 'Up to ₹10 lakh loan',
        eligibility: 'Students enrolled in higher education in West Bengal',
        deadline: '2025-11-30',
        description: 'Collateral-free loan with 4% interest rate subsidy for pursuing higher education in India or abroad.',
        status: 'Open'
      },
      {
        id: 4,
        name: 'Swami Vivekananda Merit-cum-Means Scholarship',
        provider: 'Government of West Bengal',
        amount: '₹1,000-4,000 per month',
        eligibility: 'Economically disadvantaged meritorious students',
        deadline: '2025-10-15',
        description: 'Monthly stipend for meritorious students from economically disadvantaged backgrounds.',
        status: 'Open'
      },
      {
        id: 5,
        name: 'Mid-Day Meal Scheme',
        provider: 'Government of West Bengal',
        amount: 'Free meals',
        eligibility: 'All students in government and government-aided schools',
        deadline: 'Ongoing',
        description: 'Free, nutritious mid-day meals to enhance enrollment, retention, and attendance while improving nutritional levels.',
        status: 'Open'
      },
      {
        id: 6,
        name: 'Aikyashree Scholarship',
        provider: 'WB Minority Development & Finance Corporation',
        amount: '₹1,000-₹10,000 per annum',
        eligibility: 'Students from minority communities',
        deadline: '2025-09-30',
        description: 'Financial assistance to students from minority communities to pursue education at various levels.',
        status: 'Open'
      },
      {
        id: 7,
        name: 'Sabooj Sathi',
        provider: 'Government of West Bengal',
        amount: 'Free bicycle',
        eligibility: 'Students in classes IX to XII in government schools',
        deadline: '2025-08-15',
        description: 'Free bicycles to increase access to education, particularly for girl students in rural areas.',
        status: 'Open'
      },
      {
        id: 8,
        name: 'Sikshashree Scholarship',
        provider: 'West Bengal Tribal Development Department',
        amount: '₹800-₹1,200 per annum',
        eligibility: 'SC/ST students in classes V to VIII',
        deadline: '2025-10-31',
        description: 'Annual scholarship to encourage education among SC/ST students and reduce dropout rates.',
        status: 'Open'
      }
    ],
    'Applied Schemes': [
      {
        id: 9,
        name: 'Oasis Scholarship',
        provider: 'Ministry of Minority Affairs, Govt of India',
        amount: '₹3,000-₹12,000 per annum',
        eligibility: 'Minority students with 50% marks',
        deadline: '2025-09-30',
        description: 'Scholarship for minority students to pursue technical and professional courses.',
        status: 'Applied',
        appliedDate: '2025-07-15'
      },
      {
        id: 10,
        name: 'Shikshashree Scholarship',
        provider: 'West Bengal Tribal Development Department',
        amount: '₹800 per annum',
        eligibility: 'SC/ST students in classes V-VIII',
        deadline: '2025-08-31',
        description: 'Annual scholarship for SC/ST students to encourage education and reduce dropout rates.',
        status: 'Approved',
        appliedDate: '2025-06-22'
      },
      {
        id: 11,
        name: 'Nabanna Scholarship',
        provider: 'Government of West Bengal',
        amount: 'Varies based on course',
        eligibility: 'Students pursuing education in West Bengal',
        deadline: '2025-07-31',
        description: 'Financial assistance for meritorious students from economically weaker sections.',
        status: 'Applied',
        appliedDate: '2025-07-20'
      }
    ],
    'Eligibility Check': []
  };

  useEffect(() => {
    // Trigger animations after component mounts
    setTimeout(() => setIsVisible(true), 100);
    
    // Load schemes data
    loadSchemesData();
  }, [currentSection]);

  const loadSchemesData = async () => {
    try {
      setLoading(true);
      setError(null);

      // In a real app, this would be an API call to get schemes data
      // For demo purposes, we'll use the sample data
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setSchemes(schemeData[currentSection] || []);
      
    } catch (error) {
      console.error('Error loading schemes data:', error);
      setError('Failed to load schemes: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleApplyForScheme = (schemeId) => {
    try {
      // In a real app, this would call an API to apply for the scheme
      setAlertMessage({
        type: 'success',
        text: 'You have successfully applied for this scheme. You can track its status in the "Applied Schemes" section.'
      });
      
      // Update the schemes list to move the applied scheme
      const updatedAvailableSchemes = schemeData['Available Schemes'].filter(scheme => scheme.id !== schemeId);
      const appliedScheme = schemeData['Available Schemes'].find(scheme => scheme.id === schemeId);
      
      if (appliedScheme) {
        appliedScheme.status = 'Applied';
        appliedScheme.appliedDate = new Date().toISOString().split('T')[0];
        schemeData['Applied Schemes'].push(appliedScheme);
      }
      
      schemeData['Available Schemes'] = updatedAvailableSchemes;
      
      // Refresh current view
      setSchemes(schemeData[currentSection] || []);
      
    } catch (error) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to apply for scheme: ' + (error.message || 'Unknown error')
      });
    }
  };

  const handleEligibilityCheck = (formData) => {
    try {
      // In a real app, this would call an API to check eligibility
      // For demo purposes, we'll just simulate eligibility check
      
      const cgpa = parseFloat(formData.cgpa);
      const income = parseInt(formData.familyIncome, 10);
      const age = parseInt(formData.age, 10);
      
      const eligibleSchemes = [];
      
      // Kanyashree K1 - for girls aged 13-18 with family income below 1.2 lakh
      if ((user?.gender === 'female' || formData.gender === 'female') && 
          age >= 13 && age <= 18 && income <= 120000) {
        eligibleSchemes.push(schemeData['Available Schemes'][0]);
      }
      
      // Kanyashree K2 - for girls aged 18-19 with family income below 1.2 lakh
      if ((user?.gender === 'female' || formData.gender === 'female') && 
          age >= 18 && age <= 19 && income <= 120000) {
        eligibleSchemes.push(schemeData['Available Schemes'][1]);
      }
      
      // Student Credit Card - for all students in higher education
      if (formData.educationLevel === 'higher') {
        eligibleSchemes.push(schemeData['Available Schemes'][2]);
      }
      
      // Swami Vivekananda Merit-cum-Means Scholarship - for meritorious economically disadvantaged students
      if (cgpa >= 7.5 && income <= 250000) {
        eligibleSchemes.push(schemeData['Available Schemes'][3]);
      }
      
      // Mid-Day Meal - for all government school students
      if (formData.schoolType === 'government' && formData.educationLevel === 'school') {
        eligibleSchemes.push(schemeData['Available Schemes'][4]);
      }
      
      // Aikyashree - for minority community students
      if (formData.community === 'minority') {
        eligibleSchemes.push(schemeData['Available Schemes'][5]);
      }
      
      // Sabooj Sathi - for students in classes IX to XII in government schools
      if (formData.schoolType === 'government' && 
          formData.educationLevel === 'school' && 
          formData.classLevel >= 9 && formData.classLevel <= 12) {
        eligibleSchemes.push(schemeData['Available Schemes'][6]);
      }
      
      // Sikshashree - for SC/ST students in classes V to VIII
      if ((formData.category === 'SC' || formData.category === 'ST') && 
          formData.classLevel >= 5 && formData.classLevel <= 8) {
        eligibleSchemes.push(schemeData['Available Schemes'][7]);
      }
      
      schemeData['Eligibility Check'] = eligibleSchemes;
      setSchemes(eligibleSchemes);
      
      setAlertMessage({
        type: 'info',
        text: `Eligibility check complete. You may be eligible for ${eligibleSchemes.length} schemes.`
      });
      
    } catch (error) {
      setAlertMessage({
        type: 'error',
        text: 'Failed to check eligibility: ' + (error.message || 'Unknown error')
      });
    }
  };

  const renderSchemesList = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      );
    }

    if (schemes.length === 0) {
      return (
        <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-lg text-center">
          <p className="text-gray-500 dark:text-gray-400">
            {currentSection === 'Eligibility Check' 
              ? 'Please complete the eligibility form to check available schemes.' 
              : 'No schemes available in this section.'}
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {schemes.map((scheme) => (
          <div key={scheme.id} className="card p-6 hover-lift transition-all duration-300">
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{scheme.name}</h3>
              <span className={`px-2 py-1 text-xs font-semibold rounded-full 
                ${scheme.status === 'Open' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                  scheme.status === 'Applied' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                  'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'}`}>
                {scheme.status}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{scheme.description}</p>
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-24">Provider:</span>
                <span className="text-sm text-gray-900 dark:text-white">{scheme.provider}</span>
              </div>
              <div className="flex items-center">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-24">Amount:</span>
                <span className="text-sm text-gray-900 dark:text-white">{scheme.amount}</span>
              </div>
              <div className="flex items-center">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-24">Eligibility:</span>
                <span className="text-sm text-gray-900 dark:text-white">{scheme.eligibility}</span>
              </div>
              <div className="flex items-center">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-24">Deadline:</span>
                <span className="text-sm text-gray-900 dark:text-white">{new Date(scheme.deadline).toLocaleDateString()}</span>
              </div>
              {scheme.appliedDate && (
                <div className="flex items-center">
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-24">Applied on:</span>
                  <span className="text-sm text-gray-900 dark:text-white">{new Date(scheme.appliedDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>
            
            {scheme.status === 'Open' && (
              <button
                onClick={() => handleApplyForScheme(scheme.id)}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 mt-2"
              >
                Apply Now
              </button>
            )}
            
            {scheme.status === 'Applied' && (
              <button
                className="w-full px-4 py-2 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-lg cursor-not-allowed mt-2"
                disabled
              >
                Application Under Review
              </button>
            )}
            
            {scheme.status === 'Approved' && (
              <button
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 mt-2"
                onClick={() => setAlertMessage({
                  type: 'info',
                  text: `You can view the details of your approved ${scheme.name} in the student portal.`
                })}
              >
                View Details
              </button>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderEligibilityForm = () => {
    if (currentSection !== 'Eligibility Check') return null;
    
    return (
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Check Your Eligibility for West Bengal Schemes</h3>
        <form onSubmit={(e) => {
          e.preventDefault();
          const formData = {
            cgpa: e.target.cgpa.value,
            familyIncome: e.target.familyIncome.value,
            age: e.target.age.value,
            location: e.target.location.value,
            gender: e.target.gender.value,
            community: e.target.community.value,
            category: e.target.category.value,
            schoolType: e.target.schoolType.value,
            educationLevel: e.target.educationLevel.value,
            classLevel: parseInt(e.target.classLevel.value, 10) || 0
          };
          handleEligibilityCheck(formData);
        }}>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="age" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Age</label>
              <input
                type="number"
                name="age"
                id="age"
                min="5"
                max="30"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Gender</label>
              <select
                name="gender"
                id="gender"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="familyIncome" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Annual Family Income (₹)</label>
              <input
                type="number"
                name="familyIncome"
                id="familyIncome"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="cgpa" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current CGPA/Percentage</label>
              <input
                type="number"
                name="cgpa"
                id="cgpa"
                step="0.01"
                min="0"
                max="10"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
              <select
                name="category"
                id="category"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
              </select>
            </div>
            <div>
              <label htmlFor="community" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Community</label>
              <select
                name="community"
                id="community"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="general">General</option>
                <option value="minority">Minority</option>
              </select>
            </div>
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Permanent Address Type</label>
              <select
                name="location"
                id="location"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="urban">Urban</option>
                <option value="rural">Rural</option>
              </select>
            </div>
            <div>
              <label htmlFor="educationLevel" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Education Level</label>
              <select
                name="educationLevel"
                id="educationLevel"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="school">School (Class I-XII)</option>
                <option value="higher">Higher Education</option>
              </select>
            </div>
            <div>
              <label htmlFor="classLevel" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Class/Year</label>
              <select
                name="classLevel"
                id="classLevel"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="1">Class I</option>
                <option value="2">Class II</option>
                <option value="3">Class III</option>
                <option value="4">Class IV</option>
                <option value="5">Class V</option>
                <option value="6">Class VI</option>
                <option value="7">Class VII</option>
                <option value="8">Class VIII</option>
                <option value="9">Class IX</option>
                <option value="10">Class X</option>
                <option value="11">Class XI</option>
                <option value="12">Class XII</option>
                <option value="13">1st Year College</option>
                <option value="14">2nd Year College</option>
                <option value="15">3rd Year College</option>
                <option value="16">4th Year College</option>
                <option value="17">Masters/PG</option>
              </select>
            </div>
            <div>
              <label htmlFor="schoolType" className="block text-sm font-medium text-gray-700 dark:text-gray-300">School/College Type</label>
              <select
                name="schoolType"
                id="schoolType"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                required
              >
                <option value="government">Government</option>
                <option value="governmentAided">Government-Aided</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex items-center justify-end mt-4">
              <button
                type="submit"
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
              >
                Check Eligibility
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 ${isVisible ? 'slide-in-top' : 'opacity-0'}`}>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Scholarships & Schemes</h1>
        <SectionSelector
          sections={sections}
          currentSection={currentSection}
          onSectionChange={setCurrentSection}
        />
      </div>

      {alertMessage && (
        <AlertBanner 
          type={alertMessage.type} 
          message={alertMessage.text} 
          onClose={() => setAlertMessage(null)}
          className="mb-4"
        />
      )}

      {renderEligibilityForm()}
      {renderSchemesList()}
    </div>
  );
};

export default SchemesPage;