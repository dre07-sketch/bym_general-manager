import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, User, Shield, Bell, Database, DollarSign, Save, Plus, AlertCircle, CheckCircle, X } from 'lucide-react';
import Badge from '../ui/badge';

// Define types (optional but recommended)
interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  employmentType?: string;
  status?: string; // We'll map this later
  lastLogin?: string;
}


interface SystemStatus {
  is_active: 'activate' | 'deactivate';
  message: string;
  updated_at: string;
  updated_by: number | null;
}
const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    general: {
      businessName: 'Professional Auto Garage',
      address: '123 Main Street, City, State 12345',
      phone: '(555) 123-4567',
      email: 'info@autogarage.com',
      operatingHours: {
        monday: { open: '08:00', close: '18:00', isOpen: true },
        tuesday: { open: '08:00', close: '18:00', isOpen: true },
        wednesday: { open: '08:00', close: '18:00', isOpen: true },
        thursday: { open: '08:00', close: '18:00', isOpen: true },
        friday: { open: '08:00', close: '18:00', isOpen: true },
        saturday: { open: '09:00', close: '16:00', isOpen: true },
        sunday: { open: '00:00', close: '00:00', isOpen: false }
      }
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      appointmentReminders: true,
      serviceCompletionAlerts: true,
      lowInventoryAlerts: true,
      customerFeedbackAlerts: true
    },
    security: {
      twoFactorAuth: false,
      sessionTimeout: 30,
      passwordPolicy: 'strong',
      auditLogging: true
    },
    billing: {
      taxRate: 8.5,
      currency: 'USD',
      paymentMethods: ['cash', 'card', 'check'],
      invoicePrefix: 'INV-',
      autoInvoicing: true
    }
  });

  // 👇 State for employees and loading (for Users tab)
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 👇 State for Manager Account Management
  const [ownPasswordData, setOwnPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [resetPasswordData, setResetPasswordData] = useState({
    email: '',
    newPassword: ''
  });
  const [newManagerData, setNewManagerData] = useState({
    full_name: '',
    email: '',
    phone: '',
    role: '',
    password: ''
  });

  const [ownPasswordError, setOwnPasswordError] = useState<string | null>(null);
  const [resetPasswordError, setResetPasswordError] = useState<string | null>(null);
  const [addManagerError, setAddManagerError] = useState<string | null>(null);

  const [isChangingOwnPassword, setIsChangingOwnPassword] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isAddingManager, setIsAddingManager] = useState(false);

  // 👇 State for Database Backup
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupError, setBackupError] = useState<string | null>(null);

  // 👇 State for Auto-Backup Notification
  const [latestAutoBackup, setLatestAutoBackup] = useState<string | null>(null);
  const [showBackupNotification, setShowBackupNotification] = useState(false);


  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    is_active: 'activate',
    message: 'System is operational.',
    updated_at: new Date().toISOString(),
    updated_by: null,
  });


  const [isUpdatingSystem, setIsUpdatingSystem] = useState(false);
  const [systemControlError, setSystemControlError] = useState<string | null>(null);

  const handleSystemControl = async (action: 'activate' | 'deactivate') => {
    const confirmed = window.confirm(
      action === 'deactivate'
        ? '⚠️ Are you sure you want to shut down the system? All users will be logged out and new access will be blocked.'
        : '✅ Are you sure you want to reactivate the system?'
    );
    if (!confirmed) return;

    setIsUpdatingSystem(true);
    setSystemControlError(null);

    try {
      // ✅ Get real manager ID from localStorage
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        throw new Error('You must be logged in to perform this action.');
      }
      const user = JSON.parse(userStr);
      const managerId = user.id; // ← This must match your `general_managers.id`

      if (!managerId) {
        throw new Error('Manager ID not found in session.');
      }

      const response = await fetch('https://ipamanager.bymsystem.com/api/system-control/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          is_active: action,
          updated_by: managerId, // ✅ Use real ID
          message: action === 'deactivate'
            ? 'System is under maintenance. Please try again later.'
            : 'System is back online.'
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Operation failed');

      setSystemStatus({
        is_active: action,
        message: action === 'deactivate'
          ? 'System is under maintenance. Please try again later.'
          : 'System is back online.',
        updated_at: new Date().toISOString(),
        updated_by: managerId
      });

      alert(result.message);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setSystemControlError(msg);
      alert('❌ ' + msg);
    } finally {
      setIsUpdatingSystem(false);
    }
  };
  // 👇 Add new state
  const [managers, setManagers] = useState<{ id: number; name: string; email: string }[]>([]);
  const [loadingManagers, setLoadingManagers] = useState(false);

  // 👇 Fetch managers (role = 'manager') from employees
  useEffect(() => {
    const fetchManagers = async () => {
      if (activeTab !== 'managers') return;
      setLoadingManagers(true);
      try {
        const response = await fetch('https://ipamanager.bymsystem.com/api/employees/get-managers');
        if (!response.ok) throw new Error('Failed to fetch managers');
        const data = await response.json();
        setManagers(data);
      } catch (err) {
        console.error('Error fetching managers:', err);
      } finally {
        setLoadingManagers(false);
      }
    };
    fetchManagers();
  }, [activeTab]);


  useEffect(() => {
    const fetchSystemStatus = async () => {
      try {
        const res = await fetch('https://ipamanager.bymsystem.com/api/system-control/status');
        const data = await res.json();
        if (data.success) {
          setSystemStatus(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch system status', err);
      }
    };

    if (activeTab === 'system') {
      fetchSystemStatus();
    }
  }, [activeTab]);


  // 👇 Fetch employees on mount (for Users tab)
  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('https://ipamanager.bymsystem.com/api/employees/getemployees');
        if (!response.ok) throw new Error('Failed to fetch employees');
        const data = await response.json();

        // Map backend fields to UI fields
        const mapped = data.map((emp: Employee) => ({
          id: emp.id,
          name: emp.name,
          email: emp.email,
          phone: emp.phone,
          role: emp.role,
          employmentType: emp.employmentType,
          status: 'Active', // You can add real status field later
          lastLogin: '2 hours ago' // Mock for now — replace with real field later
        }));

        setEmployees(mapped);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
          console.error('Fetch error:', err);
        } else {
          setError('Unknown error');
          console.error('Fetch error:', err);
        }
      } finally {
        setLoading(false);
      }
    };

    if (activeTab === 'users') {
      fetchEmployees();
    }
  }, [activeTab]);

  // 👇 Poll for new auto-backups every 10 seconds
  useEffect(() => {
    const checkForNewBackup = async () => {
      try {
        const response = await fetch('https://ipamanager.bymsystem.com/api/system/latest-auto-backup');
        if (!response.ok) throw new Error('Failed to check for backup');
        const { filename } = await response.json();

        if (filename && filename !== latestAutoBackup) {
          setLatestAutoBackup(filename);
          setShowBackupNotification(true);
        }
      } catch (err) {
        console.error('Error checking for auto-backup:', err);
      }
    };

    // Check immediately
    checkForNewBackup();

    // Then check every 10 seconds
    const interval = setInterval(checkForNewBackup, 10000);

    return () => clearInterval(interval);
  }, [latestAutoBackup]);

  // Handler for changing own password
  const handleChangeOwnPassword = async () => {
    const { currentPassword, newPassword, confirmPassword } = ownPasswordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setOwnPasswordError('All fields are required.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setOwnPasswordError('New passwords do not match.');
      return;
    }

    setOwnPasswordError(null);
    setIsChangingOwnPassword(true);

    try {
      // Get authentication token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      const response = await fetch('https://ipamanager.bymsystem.com/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to change password.');
      }

      alert(result.message);
      setOwnPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' }); // Clear form
    } catch (err: unknown) {
      if (err instanceof Error) {
        setOwnPasswordError(err.message);
      } else {
        setOwnPasswordError('An unknown error occurred.');
      }
    } finally {
      setIsChangingOwnPassword(false);
    }
  };


  // Handler for resetting another manager's password
  const handleResetManagerPassword = async () => {
    const { email, newPassword } = resetPasswordData;

    if (!email || !newPassword) {
      setResetPasswordError('Email and new password are required.');
      return;
    }

    setResetPasswordError(null);
    setIsResettingPassword(true);

    try {
      // Get authentication token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      const response = await fetch('https://ipamanager.bymsystem.com/api/employees/reset-manager-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email, newPassword })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to reset password.');
      }

      alert(result.message);
      setResetPasswordData({ email: '', newPassword: '' }); // Clear form
    } catch (err: unknown) {
      if (err instanceof Error) {
        setResetPasswordError(err.message);
      } else {
        setResetPasswordError('An unknown error occurred.');
      }
    } finally {
      setIsResettingPassword(false);
    }
  };


  // Handler for adding a new manager
  const handleAddNewManager = async () => {
    const { full_name, email, phone, role, password } = newManagerData;

    if (!full_name || !email || !phone || !role || !password) {
      setAddManagerError('All fields are required.');
      return;
    }

    setAddManagerError(null);
    setIsAddingManager(true);

    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/auth/add-manager', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ full_name, email, phone, role, password })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to add new manager.');
      }

      alert(result.message);
      setNewManagerData({ full_name: '', email: '', phone: '', role: '', password: '' }); // Clear form
    } catch (err: unknown) {
      if (err instanceof Error) {
        setAddManagerError(err.message);
      } else {
        setAddManagerError('An unknown error occurred.');
      }
    } finally {
      setIsAddingManager(false);
    }
  };

  // Handler for Database Backup
  const handleDatabaseBackup = async () => {
    setIsBackingUp(true);
    setBackupError(null);

    try {
      // Fetch the backup file as a Blob
      const response = await fetch('https://ipamanager.bymsystem.com/api/system/backup', {
        method: 'GET',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create backup.');
      }

      // Get the filename from the Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = 'database_backup.sql'; // Default filename
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?(.+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }

      // Convert response to Blob
      const blob = await response.blob();

      // Create a temporary URL for the blob
      const url = window.URL.createObjectURL(blob);

      // Create a temporary <a> element to trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = filename; // Set the filename for download
      document.body.appendChild(a);
      a.click(); // Simulate click to trigger download

      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      alert('Backup downloaded successfully!');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setBackupError(err.message);
      } else {
        setBackupError('An unknown error occurred.');
      }
    } finally {
      setIsBackingUp(false);
    }
  };

  // Handler to download latest auto-backup
  const handleDownloadLatestAutoBackup = async () => {
    if (!latestAutoBackup) return;

    try {
      const response = await fetch(`https://ipamanager.bymsystem.com/api/system/download-auto-backup?filename=${encodeURIComponent(latestAutoBackup)}`);

      if (!response.ok) {
        throw new Error('Failed to download backup');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = latestAutoBackup;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setShowBackupNotification(false);
      alert('✅ Auto-backup downloaded successfully!');
    } catch (err) {
      console.error('Download error:', err);
      alert('❌ Failed to download backup');
    }
  };

  const tabs = [
    { id: 'general', name: 'General', icon: SettingsIcon },
    { id: 'users', name: 'User Management', icon: User },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'billing', name: 'Billing', icon: DollarSign },
    { id: 'system', name: 'System', icon: Database },
    // 👇 NEW TAB for Manager Accounts
    { id: 'managers', name: 'Manager Accounts', icon: Shield },
  ];

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  const updateSetting = (category: string, key: string, value: unknown) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [key]: value
      }
    }));
  };

  // 👇 Mock handlers for now — replace with real API calls later
  const handleEditUser = (id: number) => {
    alert(`Edit user with ID: ${id}`);
  };

  const handleDisableUser = (id: number) => {
    if (window.confirm('Are you sure you want to disable this user?')) {
      // TODO: Call DELETE or PATCH /api/employees/:id
      setEmployees(prev => prev.filter(emp => emp.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-6 transition-colors">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Settings
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Configure system preferences and business settings
            </p>
          </div>
          <button
            onClick={handleSave}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-3 py-3 text-left rounded-xl transition-all duration-300 ${activeTab === tab.id
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                    >
                      <Icon className={`w-4 h-4 mr-3 ${activeTab === tab.id ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`} />
                      <span className="font-medium">{tab.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-6">
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Business Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Business Name
                        </label>
                        <input
                          type="text"
                          value={settings.general.businessName}
                          onChange={(e) => updateSetting('general', 'businessName', e.target.value)}
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={settings.general.phone}
                          onChange={(e) => updateSetting('general', 'phone', e.target.value)}
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Address
                        </label>
                        <input
                          type="text"
                          value={settings.general.address}
                          onChange={(e) => updateSetting('general', 'address', e.target.value)}
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Email
                        </label>
                        <input
                          type="email"
                          value={settings.general.email}
                          onChange={(e) => updateSetting('general', 'email', e.target.value)}
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Operating Hours</h3>
                    <div className="space-y-3">
                      {Object.entries(settings.general.operatingHours).map(([day, hours]) => (
                        <div key={day} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                          <div className="w-24">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">{day}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={hours.isOpen}
                              onChange={(e) => {
                                const newHours = { ...settings.general.operatingHours };
                                newHours[day as keyof typeof newHours].isOpen = e.target.checked;
                                updateSetting('general', 'operatingHours', newHours);
                              }}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400">Open</span>
                          </div>
                          {hours.isOpen && (
                            <>
                              <input
                                type="time"
                                value={hours.open}
                                onChange={(e) => {
                                  const newHours = { ...settings.general.operatingHours };
                                  newHours[day as keyof typeof newHours].open = e.target.value;
                                  updateSetting('general', 'operatingHours', newHours);
                                }}
                                className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              />
                              <span className="text-gray-500 dark:text-gray-400">to</span>
                              <input
                                type="time"
                                value={hours.close}
                                onChange={(e) => {
                                  const newHours = { ...settings.general.operatingHours };
                                  newHours[day as keyof typeof newHours].close = e.target.value;
                                  updateSetting('general', 'operatingHours', newHours);
                                }}
                                className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              />
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* User Management — NOW CONNECTED TO BACKEND */}
              {activeTab === 'users' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">User Management</h3>
                    <button
                      onClick={() => alert('Add User Form Coming Soon')}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add User
                    </button>
                  </div>

                  {loading && (
                    <div className="flex items-center justify-center py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                      <span className="ml-3 text-gray-600 dark:text-gray-400">Loading users...</span>
                    </div>
                  )}

                  {error && (
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 backdrop-blur-lg border border-red-200 dark:border-red-800/30 rounded-xl">
                      <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span className="font-medium">{error}</span>
                      </div>
                    </div>
                  )}

                  {!loading && !error && (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-800/50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              User
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Role
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Last Login
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white/50 dark:bg-gray-900/50 divide-y divide-gray-200 dark:divide-gray-700">
                          {employees.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                <div className="flex flex-col items-center">
                                  <User className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
                                  <span>No users found.</span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            employees.map((employee) => (
                              <tr key={employee.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900 dark:text-white">{employee.name}</div>
                                  <div className="text-sm text-gray-500 dark:text-gray-400">{employee.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <Badge variant={employee.role === 'Mechanic' ? 'warning' : 'destructive'}>
                                    {employee.role}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <Badge variant={systemStatus.is_active === 'activate' ? 'default' : 'destructive'}>
                                    {systemStatus.is_active === 'activate' ? 'Active' : 'Inactive'}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                  {employee.lastLogin}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <button
                                    onClick={() => handleEditUser(employee.id)}
                                    className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-3 p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDisableUser(employee.id)}
                                    className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-2 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                  >
                                    Disable
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Security Settings</h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">Two-Factor Authentication</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Add an extra layer of security to your account</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.security.twoFactorAuth}
                          onChange={(e) => updateSetting('security', 'twoFactorAuth', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Session Timeout</h4>
                      <select
                        value={settings.security.sessionTimeout}
                        onChange={(e) => updateSetting('security', 'sessionTimeout', parseInt(e.target.value))}
                        className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                      >
                        <option value={15}>15 minutes</option>
                        <option value={30}>30 minutes</option>
                        <option value={60}>1 hour</option>
                        <option value={120}>2 hours</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">Audit Logging</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Track all system activities and changes</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.security.auditLogging}
                          onChange={(e) => updateSetting('security', 'auditLogging', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notification Preferences</h3>

                  <div className="space-y-4">
                    {Object.entries(settings.notifications).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {key === 'emailNotifications' && 'Receive notifications via email'}
                            {key === 'smsNotifications' && 'Receive notifications via SMS'}
                            {key === 'appointmentReminders' && 'Get reminders for upcoming appointments'}
                            {key === 'serviceCompletionAlerts' && 'Alerts when services are completed'}
                            {key === 'lowInventoryAlerts' && 'Notifications for low inventory levels'}
                            {key === 'customerFeedbackAlerts' && 'Alerts for new customer feedback'}
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={value as boolean}
                            onChange={(e) => updateSetting('notifications', key, e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Billing Settings */}
              {activeTab === 'billing' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Billing Configuration</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tax Rate (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={settings.billing.taxRate}
                        onChange={(e) => updateSetting('billing', 'taxRate', parseFloat(e.target.value))}
                        className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Currency
                      </label>
                      <select
                        value={settings.billing.currency}
                        onChange={(e) => updateSetting('billing', 'currency', e.target.value)}
                        className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                      >
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="GBP">GBP - British Pound</option>
                        <option value="CAD">CAD - Canadian Dollar</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Invoice Prefix
                      </label>
                      <input
                        type="text"
                        value={settings.billing.invoicePrefix}
                        onChange={(e) => updateSetting('billing', 'invoicePrefix', e.target.value)}
                        className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">Auto-generate Invoices</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Automatically create invoices when services are completed</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.billing.autoInvoicing}
                        onChange={(e) => updateSetting('billing', 'autoInvoicing', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              )}

              {/* System Settings */}
              {activeTab === 'system' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">System Configuration</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Database Status</h4>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Connected</span>
                      </div>
                      <button
                        onClick={handleDatabaseBackup}
                        disabled={isBackingUp}
                        className="mt-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-blue-400 disabled:to-blue-500 text-white px-4 py-2 rounded-lg text-sm transition-all duration-300 shadow-md hover:shadow-lg"
                      >
                        {isBackingUp ? 'Backing Up...' : 'Run Backup'}
                      </button>
                      {backupError && (
                        <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-lg">
                          <p className="text-red-600 dark:text-red-400 text-xs">{backupError}</p>
                        </div>
                      )}
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">System Version</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">v2.1.0</p>
                      <button className="mt-3 text-sm bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-4 py-2 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg">
                        Check for Updates
                      </button>
                    </div>


                    {/* System Control */}
                    <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">System Control</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Temporarily shut down the system for maintenance or emergencies.
                      </p>

                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-sm font-medium">Current Status:</span>
                        <Badge variant={systemStatus.is_active === 'activate' ? 'default' : 'destructive'}>
                          {systemStatus.is_active === 'activate' ? 'Active' : 'Inactive'}
                        </Badge>
                        {systemStatus.message && (
                          <span className="text-xs text-gray-500 dark:text-gray-400 italic">
                            "{systemStatus.message}"
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => handleSystemControl('activate')}
                          disabled={isUpdatingSystem}
                          className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-60 text-white rounded-lg text-sm transition-all duration-300 shadow-md hover:shadow-lg flex items-center"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Activate System
                        </button>
                        <button
                          onClick={() => handleSystemControl('deactivate')}
                          disabled={isUpdatingSystem}
                          className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:opacity-60 text-white rounded-lg text-sm transition-all duration-300 shadow-md hover:shadow-lg flex items-center"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Shut Down System
                        </button>
                      </div>

                      {systemControlError && (
                        <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-lg">
                          <p className="text-red-600 dark:text-red-400 text-xs">{systemControlError}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 👇 Auto-Backup Notification Banner */}
                  {showBackupNotification && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 backdrop-blur-lg border border-blue-200 dark:border-blue-800/30 rounded-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300">🆕 New Auto-Backup Available</h4>
                          <p className="text-sm text-blue-600 dark:text-blue-400">A scheduled backup was created. Click to download.</p>
                        </div>
                        <button
                          onClick={handleDownloadLatestAutoBackup}
                          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-all duration-300 shadow-md hover:shadow-lg"
                        >
                          Download Now
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Data Management</h4>
                    <div className="flex flex-wrap gap-3">
                      <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg transition-all duration-300 shadow-md hover:shadow-lg">
                        Export Data
                      </button>
                      <button className="px-4 py-2 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-lg transition-all duration-300 shadow-md hover:shadow-lg">
                        Import Data
                      </button>
                      <button className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg transition-all duration-300 shadow-md hover:shadow-lg">
                        Reset System
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 👇 NEW: Manager Accounts Settings */}
              {activeTab === 'managers' && (
                <div className="space-y-8">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Manager Account Management</h3>

                  {/* Section 1: Change Own Password */}
                  <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                    <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">Change Your Password</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Current Password
                        </label>
                        <input
                          type="password"
                          placeholder="Enter your current password"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={ownPasswordData.currentPassword}
                          onChange={(e) => setOwnPasswordData({ ...ownPasswordData, currentPassword: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          New Password
                        </label>
                        <input
                          type="password"
                          placeholder="Enter your new password"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={ownPasswordData.newPassword}
                          onChange={(e) => setOwnPasswordData({ ...ownPasswordData, newPassword: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          placeholder="Confirm your new password"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={ownPasswordData.confirmPassword}
                          onChange={(e) => setOwnPasswordData({ ...ownPasswordData, confirmPassword: e.target.value })}
                        />
                      </div>
                      {ownPasswordError && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-lg">
                          <p className="text-red-600 dark:text-red-400 text-sm">{ownPasswordError}</p>
                        </div>
                      )}
                      <button
                        onClick={handleChangeOwnPassword}
                        disabled={isChangingOwnPassword}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-blue-400 disabled:to-blue-500 text-white px-4 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        {isChangingOwnPassword ? 'Changing...' : 'Change Password'}
                      </button>
                    </div>
                  </div>

                  {/* Section 2: Reset Another Manager's Password */}
                  <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                    <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">Reset Manager's Password</h4>
                    <div className="space-y-4">
                      {/* Replace the email input with this */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Select Manager
                        </label>
                        {loadingManagers ? (
                          <div className="px-4 py-3 text-gray-500">Loading managers...</div>
                        ) : (
                          <select
                            value={resetPasswordData.email}
                            onChange={(e) => setResetPasswordData({ ...resetPasswordData, email: e.target.value })}
                            className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          >
                            <option value="">-- Choose a manager --</option>
                            {managers.map((mgr) => (
                              <option key={mgr.id} value={mgr.email}>
                                {mgr.name} ({mgr.email})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          New Password
                        </label>
                        <input
                          type="password"
                          placeholder="Enter new password for this manager"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={resetPasswordData.newPassword}
                          onChange={(e) => setResetPasswordData({ ...resetPasswordData, newPassword: e.target.value })}
                        />
                      </div>
                      {resetPasswordError && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-lg">
                          <p className="text-red-600 dark:text-red-400 text-sm">{resetPasswordError}</p>
                        </div>
                      )}
                      <button
                        onClick={handleResetManagerPassword}
                        disabled={isResettingPassword}
                        className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 disabled:from-orange-400 disabled:to-orange-500 text-white px-4 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        {isResettingPassword ? 'Resetting...' : 'Reset Password'}
                      </button>
                    </div>
                  </div>

                  {/* Section 3: Add New General Manager */}
                  <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                    <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">Add New General Manager</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          placeholder="Enter full name"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={newManagerData.full_name}
                          onChange={(e) => setNewManagerData({ ...newManagerData, full_name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Email
                        </label>
                        <input
                          type="email"
                          placeholder="Enter email address"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={newManagerData.email}
                          onChange={(e) => setNewManagerData({ ...newManagerData, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Phone
                        </label>
                        <input
                          type="text"
                          placeholder="Enter phone number"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={newManagerData.phone}
                          onChange={(e) => setNewManagerData({ ...newManagerData, phone: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Role/Title
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Operations Director"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={newManagerData.role}
                          onChange={(e) => setNewManagerData({ ...newManagerData, role: e.target.value })}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Password
                        </label>
                        <input
                          type="password"
                          placeholder="Set initial password"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                          value={newManagerData.password}
                          onChange={(e) => setNewManagerData({ ...newManagerData, password: e.target.value })}
                        />
                      </div>
                    </div>
                    {addManagerError && (
                      <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-lg">
                        <p className="text-red-600 dark:text-red-400 text-sm">{addManagerError}</p>
                      </div>
                    )}
                    <button
                      onClick={handleAddNewManager}
                      disabled={isAddingManager}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-green-400 disabled:to-green-500 text-white px-4 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      {isAddingManager ? 'Adding...' : 'Add New Manager'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Custom animations */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Settings;