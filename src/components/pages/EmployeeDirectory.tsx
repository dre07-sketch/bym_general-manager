import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Phone,
  Mail,
  Award,
  Clock,
  User,
  BarChart2,
  TrendingUp,
  Users,
  Wrench,
  Calendar,
  Briefcase,
  CheckCircle,
  XCircle
} from 'lucide-react';
import Modal from '../ui/Modal';
import Badge from '../ui/badge';
import CreateAccount from './Create_Employee_account';

// Recharts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  Cell
} from 'recharts';

interface Schedule {
  isWorking: boolean;
  start: string;
  end: string;
}

interface PerformanceMetrics {
  completedJobs: number;
  averageCompletionTime: number;
  efficiency: number;
  customerSatisfactionRating: number;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  isAvailable: boolean;
  specialty: string[];
  currentWorkload: number;
  performanceMetrics: PerformanceMetrics;
  certifications: string[];
  schedule: Record<string, Schedule>;
  image: string | null;
}

interface AttendanceAction {
  type: 'in' | 'out';
  time: string;
}

interface AttendanceRecord {
  date: string;
  actions: AttendanceAction[];
}

const EmployeeDirectory = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [employeeAttendance, setEmployeeAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/employees/getemployees');
      if (!response.ok) {
        throw new Error(`Failed to fetch employees: ${response.statusText}`);
      }

      const data = await response.json();
      const transformedEmployees = data.map((item: any) => {
        // Safely parse expertise
        const certifications = Array.isArray(item.expertise)
          ? item.expertise
          : typeof item.expertise === 'string'
            ? item.expertise.split(',').map((s) => s.trim()).filter(Boolean)
            : [];

        return {
          id: item.id.toString(),
          name: item.name || 'Unknown',
          email: item.email || 'N/A',
          phone: item.phone || 'N/A',
          role: formatRoleForState(item.role),
          isAvailable: true,
          specialty: item.specialty ? [item.specialty] : [],
          currentWorkload: 0,
          performanceMetrics: {
            completedJobs: 0,
            averageCompletionTime: 0,
            efficiency: 85,
            customerSatisfactionRating: 4.5,
          },
          certifications,
          schedule: {
            monday: { isWorking: true, start: '9:00', end: '17:00' },
            tuesday: { isWorking: true, start: '9:00', end: '17:00' },
            wednesday: { isWorking: true, start: '9:00', end: '17:00' },
            thursday: { isWorking: true, start: '9:00', end: '17:00' },
            friday: { isWorking: true, start: '9:00', end: '17:00' },
            saturday: { isWorking: false, start: '', end: '' },
            sunday: { isWorking: false, start: '', end: '' },
          },
          // Use the image URL directly from the API response
          image: item.image || null,
        };
      });

      setEmployees(transformedEmployees);
    } catch (err) {
      console.error('Error fetching employees:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch attendance for selected employee
  const fetchEmployeeAttendance = async (employeeId: string) => {
    setLoadingAttendance(true);
    try {
      const response = await fetch(`https://ipamanager.bymsystem.com/api/employees/${employeeId}/attendance`);
      if (!response.ok) throw new Error('Failed to fetch attendance');

      const data = await response.json();
      setEmployeeAttendance(data);
    } catch (err) {
      console.error('Attendance fetch error:', err);
      setEmployeeAttendance([]);
    } finally {
      setLoadingAttendance(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === '' || employee.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  // Dashboard Stats
  const totalEmployees = employees.length;
  const mechanics = employees.filter(e => e.role === 'mechanic').length;
  const serviceManagers = employees.filter(e => e.role === 'service-manager').length;
  const customerService = employees.filter(e => e.role === 'customer-service').length;

  // Employees by Role (for bar chart)
  const roleData = [
    { name: 'Mechanics', count: mechanics, color: '#3B82F6' },
    { name: 'Service Managers', count: serviceManagers, color: '#10B981' },
    { name: 'Customer Service', count: customerService, color: '#F59E0B' },
    { name: 'Others', count: totalEmployees - mechanics - serviceManagers - customerService, color: '#8B5CF6' }
  ];

  // Hiring Trend (Line Chart) - Group by month
  const hiringTrend = React.useMemo(() => {
    const trend = []; 
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const mockJoinDates = employees.map(() => {
      const date = new Date();
      date.setMonth(date.getMonth() - Math.floor(Math.random() * 24));
      return date;
    });

    const counts = Array(12).fill(0);
    mockJoinDates.forEach(date => {
      counts[date.getMonth()]++;
    });

    counts.forEach((hires, i) => {
      trend.push({ month: monthNames[i], hires });
    });

    return trend;
  }, [employees]);

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'mechanic': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'service-manager': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'customer-service': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'admin': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const formatRole = (role: string) => {
    return role.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formatRoleForState = (role: string) => {
    return role.toLowerCase().replace(/\s+/g, '-');
  };

  const handleViewEmployee = async (employee: Employee) => {
    setSelectedEmployee(employee);
    await fetchEmployeeAttendance(employee.id);
    setIsViewModalOpen(true);
  };

  const getCurrentShift = (employee: Employee) => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const schedule = employee.schedule[today as keyof typeof employee.schedule];
    return !schedule.isWorking ? 'Off Today' : `${schedule.start} - ${schedule.end}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading employees...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20 min-h-screen">
        <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">Error Loading Employees</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-4 md:p-6 transition-colors">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
            Employee Directory
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage staff information, performance, and hiring trends
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center md:justify-start gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {/* Dashboard Cards */}
      <div className="relative z-10 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
        <DashboardCard
          title="Total Employees"
          value={totalEmployees}
          icon={<Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />}
          color="blue"
          trend="+5%"
        />
        <DashboardCard
          title="Mechanics"
          value={mechanics}
          icon={<Wrench className="w-8 h-8 text-green-600 dark:text-green-400" />}
          color="green"
          trend="+2%"
        />
        <DashboardCard
          title="Service Managers"
          value={serviceManagers}
          icon={<Award className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />}
          color="yellow"
          trend="0%"
        />
        <DashboardCard
          title="Avg. Rating"
          value={`${(employees.reduce((acc, e) => acc + (e.performanceMetrics?.customerSatisfactionRating || 4.5), 0) / totalEmployees || 4.5).toFixed(1)}/5`}
          icon={<TrendingUp className="w-8 h-8 text-purple-600 dark:text-purple-400" />}
          color="purple"
          trend="+0.2"
        />
      </div>

      {/* Search and Filters */}
      <div className="relative z-10 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 mb-6 md:mb-8 transition-colors">
        <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Search employees by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
          >
            <option value="">All Roles</option>
            <option value="mechanic">Mechanic</option>
            <option value="service-manager">Service Manager</option>
            <option value="customer-service">Customer Service</option>
            <option value="admin">Administrator</option>
          </select>
        </div>
      </div>

      {/* Charts */}
      <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
        {/* Bar Chart */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <BarChart2 className="w-5 h-5 mr-2 text-blue-600" />
            Employees by Role
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={roleData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '0.5rem',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {roleData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Area Chart */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
            Hiring Trend (Last 12 Months)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={hiringTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '0.5rem',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                }}
              />
              <Area type="monotone" dataKey="hires" stroke="#10B981" fill="url(#colorHires)" strokeWidth={2} />
              <defs>
                <linearGradient id="colorHires" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.1} />
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Employee Grid */}
      <div className="relative z-10 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {filteredEmployees.length > 0 ? (
          filteredEmployees.map((employee) => (
            <div
              key={employee.id}
              className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {employee.image ? (
                    <img
                      src={employee.image}
                      alt={employee.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-md"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48';
                      }}
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-md">
                      <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{employee.name}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${getRoleColor(employee.role)}`}>
                      {formatRole(employee.role)}
                    </span>
                  </div>
                </div>
                <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${employee.isAvailable
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                  }`}>
                  {employee.isAvailable ? (
                    <>
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Available
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3 h-3 mr-1" />
                      Busy
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                  <Phone className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                  {employee.phone}
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                  <Mail className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                  {employee.email}
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                  <Clock className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                  {getCurrentShift(employee)}
                </div>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300 mb-2">
                  <span>Workload</span>
                  <span>{employee.currentWorkload}/5</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${employee.currentWorkload >= 4 ? 'bg-red-500' :
                      employee.currentWorkload >= 2 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                    style={{ width: `${(employee.currentWorkload / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Specialties:</p>
                <div className="flex flex-wrap gap-1">
                  {employee.specialty.slice(0, 2).map((spec, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs rounded-full"
                    >
                      {spec}
                    </span>
                  ))}
                  {employee.specialty.length > 2 && (
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs rounded-full">
                      +{employee.specialty.length - 2} more
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => handleViewEmployee(employee)}
                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium transition-colors flex items-center"
                >
                  View Details
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="inline-block p-4 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
              <User className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No employees found</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}
      </div>

      {/* Create Account Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <CreateAccount
              onClose={() => setIsCreateModalOpen(false)}
              onEmployeeCreated={fetchEmployees}
            />
          </div>
        </div>
      )}

      {/* View Employee Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={`Employee Details - ${selectedEmployee?.name}`}
        size="xl"
        className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-2xl border border-white/30 dark:border-white/10"
      >
        {selectedEmployee && (
          <div className="space-y-6 text-left">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-gray-200 dark:border-gray-700">
              {selectedEmployee.image ? (
                <img
                  src={selectedEmployee.image}
                  alt={selectedEmployee.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-gray-800 shadow-lg"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/96';
                  }}
                />
              ) : (
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg">
                  <User className="w-12 h-12 text-blue-600 dark:text-blue-400" />
                </div>
              )}
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedEmployee.name}</h2>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(selectedEmployee.role)}`}>
                  {formatRole(selectedEmployee.role)}
                </span>
                <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-4">
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <Phone className="w-4 h-4 mr-2" />
                    {selectedEmployee.phone}
                  </div>
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <Mail className="w-4 h-4 mr-2" />
                    {selectedEmployee.email}
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-xl">
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed Jobs</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{selectedEmployee.performanceMetrics.completedJobs}</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-xl">
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Time</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{selectedEmployee.performanceMetrics.averageCompletionTime}h</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 p-4 rounded-xl">
                <p className="text-sm text-gray-600 dark:text-gray-400">Rating</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{selectedEmployee.performanceMetrics.customerSatisfactionRating}/5</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 p-4 rounded-xl">
                <p className="text-sm text-gray-600 dark:text-gray-400">Efficiency</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{selectedEmployee.performanceMetrics.efficiency}%</p>
              </div>
            </div>

            {/* Detailed Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-xl">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2 text-blue-600" />
                  Personal Information
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Employee ID:</span>
                    <span className="text-gray-900 dark:text-white font-medium">{selectedEmployee.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Phone:</span>
                    <span className="text-gray-900 dark:text-white font-medium">{selectedEmployee.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Email:</span>
                    <span className="text-gray-900 dark:text-white font-medium">{selectedEmployee.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Status:</span>
                    <span className={`text-sm font-medium px-2 py-1 rounded-full ${selectedEmployee.isAvailable
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                      }`}>
                      {selectedEmployee.isAvailable ? 'Available' : 'Busy'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-xl">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <Briefcase className="w-5 h-5 mr-2 text-green-600" />
                  Professional Details
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Role:</span>
                    <span className={`text-sm font-medium px-2 py-1 rounded-full ${getRoleColor(selectedEmployee.role)}`}>
                      {formatRole(selectedEmployee.role)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Current Workload:</span>
                    <span className="text-gray-900 dark:text-white font-medium">{selectedEmployee.currentWorkload}/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Current Shift:</span>
                    <span className="text-gray-900 dark:text-white font-medium">{getCurrentShift(selectedEmployee)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Certifications */}
            <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-xl">
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <Award className="w-5 h-5 mr-2 text-yellow-600" />
                Certifications
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedEmployee.certifications.map((cert, index) => (
                  <Badge key={index} variant="default" className="text-xs">
                    {cert}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Specialties */}
            <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-xl">
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <Wrench className="w-5 h-5 mr-2 text-purple-600" />
                Specialties
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedEmployee.specialty.map((spec, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gradient-to-r from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 text-purple-800 dark:text-purple-300 text-sm rounded-full"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            {/* Attendance Records */}
            <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-xl">
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-orange-600" />
                Recent Attendance
              </h4>

              {loadingAttendance ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                </div>
              ) : employeeAttendance.length > 0 ? (
                <div className="space-y-3">
                  {employeeAttendance.map((day: AttendanceRecord, index: number) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <span className="font-medium text-gray-900 dark:text-white">
                        {new Date(day.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>

                      <div className="flex space-x-2">
                        {day.actions.map((action: AttendanceAction, idx: number) => (
                          <span
                            key={idx}
                            className={`px-2 py-1 rounded text-xs font-medium ${action.type === 'in'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                              }`}
                          >
                            {action.type === 'in' ? 'Clocked In' : 'Clocked Out'} • {action.time}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                  No attendance records found
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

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

// Reusable Dashboard Card
interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'yellow' | 'purple';
  trend: string;
}

const DashboardCard = ({ title, value, icon, color, trend }: DashboardCardProps) => {
  const colorClasses = {
    blue: {
      bg: 'from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30',
      text: 'text-blue-600 dark:text-blue-400',
    },
    green: {
      bg: 'from-green-100 to-green-200 dark:from-green-900/30 dark:to-green-800/30',
      text: 'text-green-600 dark:text-green-400',
    },
    yellow: {
      bg: 'from-yellow-100 to-yellow-200 dark:from-yellow-900/30 dark:to-yellow-800/30',
      text: 'text-yellow-600 dark:text-yellow-400',
    },
    purple: {
      bg: 'from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30',
      text: 'text-purple-600 dark:text-purple-400',
    },
  };

  const currentColor = colorClasses[color] || colorClasses.blue;

  return (
    <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-all duration-300 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 ${trend.startsWith('+') ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
              {trend} from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${currentColor.bg} backdrop-blur-sm`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDirectory;