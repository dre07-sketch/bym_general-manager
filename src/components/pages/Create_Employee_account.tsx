import React, { useState, useEffect } from 'react';
import {
  Eye,
  EyeOff,
  Briefcase,
  Phone,
  MapPin,
  Calendar,
  Award,
  DollarSign,
  Clock,
  Upload,
  XCircle,
  CheckCircle
} from 'lucide-react';
import axios from 'axios';

// Define props for modal integration
interface CreateAccountProps {
  onClose: () => void;
  onEmployeeCreated?: () => void;
}

// Type guard for Axios errors (no `any`)
function isAxiosError(
  error: unknown
): error is {
  response?: {
    data: { message?: string; error?: string };
    status: number;
  };
} {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof (error as { response?: unknown }).response === 'object'
  );
}

// Employment type
type EmploymentType = 'Permanent' | 'Temporary';

const CreateAccount: React.FC<CreateAccountProps> = ({ onClose, onEmployeeCreated }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [newEmployeeId, setNewEmployeeId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    // Check localStorage or prefers-color-scheme
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    specialty: '',
    image: null as File | null,
    isMechanicPermanent: 'Permanent' as EmploymentType,
    phoneNumber: '',
    address: '',
    joinDate: '',
    expertise: '',
    experience: '',
    salary: '',
    workingHours: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);

  const roles = [
    'Manager',          // → maps to "manager"
    'Part Coordinator', // → maps to "part-coordinator"
    'Stock Manager',    // → maps to "stock-manager"
    'tool-manager',     // → maps to "tool-manager"
    'Inspection',       // → maps to "inspector"
    'Mechanic',         // → maps to "finance"
    'Reception',        // → maps to "customer-service"
    'Communication',    // → maps to "communication"
    'Marketing',        // → maps to "marketing"
  ];

  const specialties = [
    'General Maintenance',
    'Engine Specialist',
    'Transmission Specialist',
    'Electrical Systems',
    'Brake Systems',
    'Suspension Specialist',
    'Diagnostics'
  ];

  const inspectionSpecialties = [
    'Petrol Vehicle',
    'Electric Vehicle'
  ];

  const isMechanic = formData.role === 'Mechanic';
  const isInspection = formData.role === 'Inspection';

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  // ✅ Typed event
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
    }
  };

  // ✅ Typed updater
  const updateFormData = (field: string, value: string | File | null) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // ✅ Prevent invalid role values
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (roles.includes(value)) {
      updateFormData('role', value);
    }
  };

  // ✅ Step 1: Validate and go to step 2
  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();

    // Password match check (for non-mechanics)
    if (formData.role !== 'Mechanic') {
      if (formData.password !== formData.confirmPassword) {
        setPasswordMatch(false);
        return;
      }
      setPasswordMatch(true);
    }

    // Specialty required for Inspection
    if (isInspection && !formData.specialty) {
      setSubmitError('Please select a vehicle type for Inspection role.');
      return;
    }

    setSubmitError(null);
    setStep(2);
  };

  const handlePrevStep = () => {
    setStep(1);
  };

  // ✅ Final form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const formPayload = new FormData();

      formPayload.append('fullName', formData.fullName);
      formPayload.append('email', formData.email);
      formPayload.append('role', formData.role);

      if (formData.role !== 'Mechanic') {
        formPayload.append('password', formData.password);
      }

      if (formData.role === 'Mechanic' || formData.role === 'Inspection') {
        formPayload.append('specialty', formData.specialty);
      }

      if (formData.role === 'Mechanic') {
        formPayload.append('isMechanicPermanent', formData.isMechanicPermanent);
        formPayload.append('expertise', formData.expertise);
        formPayload.append('experience', formData.experience);
      }

      formPayload.append('phoneNumber', formData.phoneNumber);
      formPayload.append('address', formData.address);
      formPayload.append('joinDate', formData.joinDate);
      formPayload.append('salary', formData.salary);
      formPayload.append('workingHours', formData.workingHours);

      if (formData.image) {
        formPayload.append('image', formData.image);
      }

      const response = await axios.post('https://ipamanager.bymsystem.com/api/employees', formPayload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const employeeId = String(response.data.employeeId || 'Unknown');
      setNewEmployeeId(employeeId);
      setShowSuccess(true);

      if (onEmployeeCreated) {
        onEmployeeCreated();
      }

      setTimeout(() => {
        onClose();
        setShowSuccess(false);
        setStep(1);
        setFormData({
          fullName: '',
          email: '',
          password: '',
          confirmPassword: '',
          role: '',
          specialty: '',
          image: null,
          isMechanicPermanent: 'Permanent',
          phoneNumber: '',
          address: '',
          joinDate: '',
          expertise: '',
          experience: '',
          salary: '',
          workingHours: ''
        });
      }, 3000);

    } catch (error: unknown) {
      console.error('Error creating employee:', error);

      let message = 'Failed to create employee';

      if (error instanceof Error) {
        message = error.message;
      } else if (isAxiosError(error)) {
        message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          `Request failed with status ${error.response?.status}`;
      }

      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm w-full mx-4 animate-fade-in transition-colors`}>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Success!</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Employee #{newEmployeeId} created successfully.
              </p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                <div
                  className="bg-green-600 h-2.5 rounded-full animate-progress"
                  style={{ animationDuration: '3s' }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Content */}
      <div className={`w-full bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden transition-colors`}>
        {/* Header with Dark Mode Toggle */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-6 h-28 relative">
          <button
            onClick={toggleDarkMode}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? (
              <svg className="w-5 h-5 text-yellow-200" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>

          <h2 className="text-xl font-bold text-white">
            {step === 1 ? 'Add New Employee' : 'Professional Details'}
          </h2>
          <div className="mt-4 flex items-center">
            <div className="flex-1 bg-blue-500 bg-opacity-30 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all duration-300"
                style={{ width: step === 1 ? '50%' : '100%' }}
              ></div>
            </div>
            <div className="ml-4 text-sm text-blue-100">Step {step} of 2</div>
          </div>
        </div>

        <div className="p-6 text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-900 transition-colors">
          {submitError && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-md text-sm">
              {submitError}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleNextStep} className="space-y-4">
              {/* Profile Image */}
              <div className="flex justify-center">
                <label className="relative group cursor-pointer">
                  <div
                    className={`w-20 h-20 rounded-full overflow-hidden border-2 border-gray-200 dark:border-gray-600 
                      ${!formData.image && 'bg-gray-100 dark:bg-gray-800'} flex items-center justify-center`}
                  >
                    {formData.image ? (
                      <img
                        src={URL.createObjectURL(formData.image)}
                        alt="Profile"
                        className="w-full h-full object-cover"
                        onLoad={(e) => {
                          URL.revokeObjectURL((e.target as HTMLImageElement).src);
                        }}
                      />
                    ) : (
                      <Upload className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </label>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => updateFormData('fullName', e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateFormData('email', e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    placeholder="employee@company.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role *</label>
                  <select
                    required
                    value={formData.role}
                    onChange={handleRoleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                  >
                    <option value="">Select a role</option>
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mechanic Fields */}
                {isMechanic && (
                  <>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Specialty *</label>
                      <select
                        required
                        value={formData.specialty}
                        onChange={(e) => updateFormData('specialty', e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                      >
                        <option value="">Select a specialty</option>
                        {specialties.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Employment Type</label>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={formData.isMechanicPermanent === 'Permanent'}
                            onChange={() => updateFormData('isMechanicPermanent', 'Permanent')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">Permanent</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={formData.isMechanicPermanent === 'Temporary'}
                            onChange={() => updateFormData('isMechanicPermanent', 'Temporary')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">Temporary</span>
                        </label>
                      </div>
                    </div>
                  </>
                )}

                {/* Inspection Specialty */}
                {isInspection && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Vehicle Type *</label>
                    <div className="flex flex-col space-y-2">
                      {inspectionSpecialties.map((type) => (
                        <label key={type} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            name="specialty"
                            value={type}
                            checked={formData.specialty === type}
                            onChange={(e) => updateFormData('specialty', e.target.value)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Password Fields (non-Mechanics) */}
                {!isMechanic && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password *</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={formData.password}
                          onChange={(e) => updateFormData('password', e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm pr-10 text-gray-900 dark:text-white"
                          placeholder="Enter password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm Password *</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={formData.confirmPassword}
                          onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                          className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm pr-10 text-gray-900 dark:text-white ${!passwordMatch ? 'border-red-500 dark:border-red-700' : 'border-gray-300 dark:border-gray-600'
                            }`}
                          placeholder="Confirm password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                          )}
                        </button>
                      </div>
                      {!passwordMatch && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                          <XCircle className="h-3 w-3" />
                          Passwords do not match
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors"
                >
                  Next
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Salary *</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-4 w-4" />
                      <input
                        type="number"
                        required
                        value={formData.salary}
                        onChange={(e) => updateFormData('salary', e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                        placeholder="Enter salary"
                        step="0.01"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-4 w-4" />
                      <input
                        type="tel"
                        required
                        value={formData.phoneNumber}
                        onChange={(e) => updateFormData('phoneNumber', e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Joining Date *</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-4 w-4" />
                      <input
                        type="date"
                        required
                        value={formData.joinDate}
                        onChange={(e) => updateFormData('joinDate', e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 h-4 w-4" />
                      <textarea
                        required
                        value={formData.address}
                        onChange={(e) => updateFormData('address', e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                        placeholder="Enter address"
                        rows={4}
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Working Hours *</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-4 w-4" />
                      <input
                        type="text"
                        required
                        value={formData.workingHours}
                        onChange={(e) => updateFormData('workingHours', e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                        placeholder="e.g., Monday-Friday, 9AM-5PM"
                      />
                    </div>
                  </div>

                  {isMechanic && (
                    <>
                      <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Expertise *</label>
                        <div className="relative">
                          <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-4 w-4" />
                          <input
                            type="text"
                            required
                            value={formData.expertise}
                            onChange={(e) => updateFormData('expertise', e.target.value)}
                            className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                            placeholder="Your expertise"
                          />
                        </div>
                      </div>

                      <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience (years) *</label>
                        <div className="relative">
                          <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-4 w-4" />
                          <input
                            type="number"
                            min="0"
                            required
                            value={formData.experience}
                            onChange={(e) => updateFormData('experience', e.target.value)}
                            className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-white"
                            placeholder="Years of experience"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={isSubmitting}
                  className="px-5 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-md hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors disabled:opacity-70"
                >
                  {isSubmitting ? 'Creating...' : 'Add Employee'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* CSS Animations */}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes progress {
            from { width: 0%; }
            to { width: 100%; }
          }
          .animate-fade-in {
            animation: fadeIn 0.3s ease-out forwards;
          }
          .animate-progress {
            animation: progress 3s linear forwards;
          }
        `}
      </style>
    </>
  );
};

export default CreateAccount;