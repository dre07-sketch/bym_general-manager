import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  User,
  Car,
  Plus,
  List,
  RefreshCw,
  Edit2,
  Trash2,
  AlertCircle,
  Wrench,
  CheckCircle,
  XCircle
} from 'lucide-react';
import Badge from '../ui/badge';

// TypeScript Interfaces
interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: 'individual' | 'company';
}

interface Vehicle {
  id: number;
  make: string;
  model: string;
  year: string;
  license_plate: string;
  color: string;
  mileage: string;
}

interface Mechanic {
  id: number;
  name: string;
  specialty: string;
  phone: string;
  is_available: boolean;
  current_workload: number;
  estimated_start_time: string | null;
}

interface Appointment {
  id: number;
  customer_id: string;
  customer_name: string;
  vehicle_model: string;
  license_plate: string;
  appointment_date: string;
  appointment_time: string;
  service_type: string;
  duration_minutes: number;
  service_bay: string;
  notes: string;
  created_at: string;
  status: string;
}

const AppointmentScheduler: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'schedule' | 'list'>('schedule');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [newAppointment, setNewAppointment] = useState({
    customer_id: '',
    customer_name: '',
    vehicle_model: '',
    license_plate: '',
    appointment_date: selectedDate,
    appointment_time: '09:00',
    service_type: '',
    duration_minutes: 60,
    service_bay: '',
    notes: ''
  });

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch appointments for selected date
  const fetchAppointments = async (date: string) => {
    try {
      setLoading(true);
      const response = await fetch(`https://ipamanager.bymsystem.com/api/appointments?date=${date}`);
      if (!response.ok) throw new Error('Failed to fetch appointments');
      const data: Appointment[] = await response.json();
      setAppointments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      showToast('Failed to fetch appointments. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all customers
  const fetchCustomers = async () => {
    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/appointments/customers');
      if (!response.ok) throw new Error('Failed to fetch customers');
      const data: Customer[] = await response.json();
      setCustomers(data);
    } catch (err) {
      console.error('Error fetching customers:', err);
    }
  };

  // Fetch vehicles for selected customer
  const fetchVehicles = async (customerId: string) => {
    if (!customerId) {
      setVehicles([]);
      return;
    }

    try {
      const response = await fetch(`https://ipamanager.bymsystem.com/api/appointments/vehicles/${customerId}`);
      if (!response.ok) throw new Error('Failed to fetch vehicles');
      const data: Vehicle[] = await response.json();
      setVehicles(data);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
    }
  };

  // Fetch mechanics
  const fetchMechanics = async () => {
    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/appointments/mechanics');
      if (!response.ok) throw new Error('Failed to fetch mechanics');
      const data: Mechanic[] = await response.json();
      setMechanics(data);
    } catch (err) {
      console.error('Error fetching mechanics:', err);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchCustomers();
    fetchMechanics();
    fetchAppointments(selectedDate);
  }, []);

  // Load vehicles when customer changes
  useEffect(() => {
    fetchVehicles(selectedCustomer);
  }, [selectedCustomer]);

  // Update date and fetch appointments
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    fetchAppointments(newDate);
  };

  // Handle customer selection
  const handleCustomerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const customerId = e.target.value;
    setSelectedCustomer(customerId);

    // Find customer and update appointment form
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setNewAppointment(prev => ({
        ...prev,
        customer_id: customerId,
        customer_name: customer.name
      }));
    }
  };

  const handleVehicleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const vehicleId = e.target.value;
    const vehicle = vehicles.find(v => v.id.toString() === vehicleId);
    if (vehicle) {
      setNewAppointment(prev => ({
        ...prev,
        vehicle_model: `${vehicle.make} ${vehicle.model} (${vehicle.year})`,
        license_plate: vehicle.license_plate || ''
      }));
    }
  };

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewAppointment(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Create new appointment
  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newAppointment)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create appointment');
      }

      const result = await response.json();
      console.log('Appointment created:', result);

      // Refresh appointments
      fetchAppointments(selectedDate);

      // Reset form and close modal
      setNewAppointment({
        customer_id: '',
        customer_name: '',
        vehicle_model: '',
        license_plate: '',
        appointment_date: selectedDate,
        appointment_time: '09:00',
        service_type: '',
        duration_minutes: 60,
        service_bay: '',
        notes: ''
      });
      setSelectedCustomer('');

      showToast('Appointment created successfully!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create appointment', 'error');
    }
  };

  // Get status badge with proper variant
  const getStatusBadge = (status: string) => {
    const badgeVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      'pending': 'outline',
      'converted': 'secondary',
      'scheduled': 'secondary',
      'confirmed': 'default',
      'in-progress': 'secondary',
      'completed': 'default',
      'cancelled': 'destructive'
    };

    return (
      <Badge variant={badgeVariants[status] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  // Time slots
  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  // Service bays
  const serviceBays = ['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4', 'Bay 5'];

  // Refresh appointments
  const handleRefresh = () => {
    fetchAppointments(selectedDate);
  };

  // Stats calculation
  const totalAppointments = appointments.length;
  const confirmedAppointments = appointments.filter(a => a.status === 'confirmed').length;
  const pendingAppointments = appointments.filter(a => a.status === 'pending').length;
  const availableMechanics = mechanics.filter(m => m.is_available).length;

  if (loading && appointments.length === 0 && activeTab === 'list') {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading appointments...</p>
        </div>
      </div>
    );
  }

  return (
    // Changed: Removed padding and made container full width
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 transition-colors">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Changed: Removed max-width constraint and added full width */}
      <div className="w-full relative z-10 px-4 md:px-6">
        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 px-6 py-4 rounded-2xl shadow-xl flex items-center space-x-3 z-50 transform transition-all duration-300 ${toast.type === 'success'
            ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
            : 'bg-gradient-to-r from-red-500 to-rose-600 text-white'
            }`}>
            {toast.type === 'success' ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
            <span className="font-medium">{toast.message}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 pt-6">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Appointment Scheduler
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage customer appointments and mechanic schedules
            </p>
          </div>
          <div className="bg-white/20 dark:bg-gray-800/30 p-3 rounded-xl">
            <Calendar className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Appointments"
            value={totalAppointments}
            icon={<Calendar className="w-8 h-8 text-blue-600 dark:text-blue-400" />}
            color="blue"
          />
          <StatCard
            title="Confirmed"
            value={confirmedAppointments}
            icon={<CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />}
            color="green"
          />
          <StatCard
            title="Pending"
            value={pendingAppointments}
            icon={<Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />}
            color="yellow"
          />
          <StatCard
            title="Available Mechanics"
            value={availableMechanics}
            icon={<Wrench className="w-8 h-8 text-purple-600 dark:text-purple-400" />}
            color="purple"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/20 dark:to-rose-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-1 flex space-x-1 mb-8">
          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-300 ${activeTab === 'schedule'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Schedule Appointment</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-300 ${activeTab === 'list'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <List className="w-4 h-4" />
              <span>Appointment List</span>
            </div>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'schedule' && (
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Schedule New Appointment</h2>

            <form onSubmit={handleCreateAppointment} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Customer *
                  </label>
                  <select
                    value={selectedCustomer}
                    onChange={handleCustomerChange}
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                  >
                    <option value="">Select Customer</option>
                    {customers.map(customer => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name} ({customer.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Vehicle *
                  </label>
                  <select
                    value={newAppointment.vehicle_model ? vehicles.find(v =>
                      `${v.make} ${v.model} (${v.year})` === newAppointment.vehicle_model)?.id.toString() || '' : ''}
                    onChange={handleVehicleChange}
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                  >
                    <option value="">Select Vehicle</option>
                    {vehicles.map(vehicle => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.make} {vehicle.model} ({vehicle.year}) - {vehicle.license_plate}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Date *
                  </label>
                  <input
                    type="date"
                    name="appointment_date"
                    value={newAppointment.appointment_date}
                    onChange={handleInputChange}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Time *
                  </label>
                  <select
                    name="appointment_time"
                    value={newAppointment.appointment_time}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                  >
                    {timeSlots.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Service Type *
                  </label>
                  <input
                    type="text"
                    name="service_type"
                    value={newAppointment.service_type}
                    onChange={handleInputChange}
                    placeholder="e.g., Oil Change, Brake Inspection"
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm placeholder-gray-500 dark:placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Duration (minutes)
                  </label>
                  <select
                    name="duration_minutes"
                    value={newAppointment.duration_minutes}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                  >
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="90">1.5 hours</option>
                    <option value="120">2 hours</option>
                    <option value="180">3 hours</option>
                    <option value="240">4 hours</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Service Bay
                  </label>
                  <select
                    name="service_bay"
                    value={newAppointment.service_bay}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                  >
                    <option value="">Auto-assign</option>
                    {serviceBays.map(bay => (
                      <option key={bay} value={bay}>{bay}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={newAppointment.notes}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Additional notes or special requirements..."
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm placeholder-gray-500 dark:placeholder-gray-400"
                />
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="reset"
                  onClick={() => {
                    setNewAppointment({
                      customer_id: '',
                      customer_name: '',
                      vehicle_model: '',
                      license_plate: '',
                      appointment_date: selectedDate,
                      appointment_time: '09:00',
                      service_type: '',
                      duration_minutes: 60,
                      service_bay: '',
                      notes: ''
                    });
                    setSelectedCustomer('');
                  }}
                  className="px-5 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl transition-colors font-medium"
                >
                  Clear Form
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 flex items-center font-medium shadow-md hover:shadow-lg"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Schedule Appointment
                </button>
              </div>
            </form>

            {/* Mechanic Availability */}
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Wrench className="w-5 h-5 mr-2 text-blue-500" />
                Mechanic Availability
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {mechanics.map(mechanic => (
                  <div key={mechanic.id} className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl p-4 transition-all duration-300 hover:shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900 dark:text-white">{mechanic.name}</h4>
                      <Badge variant={mechanic.is_available ? 'default' : 'destructive'}>
                        {mechanic.is_available ? 'Available' : 'Busy'}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                      <div>Specialty: {mechanic.specialty || 'General'}</div>
                      <div>Phone: {mechanic.phone}</div>
                      {mechanic.current_workload > 0 && (
                        <div>Workload: {mechanic.current_workload} active jobs</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="space-y-6">
            {/* Date Selector */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-6 transition-colors">
              <div className="flex items-center space-x-4">
                <Calendar className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                />
                <span className="text-gray-600 dark:text-gray-400">
                  {appointments.length} appointments scheduled
                </span>
                <button
                  onClick={handleRefresh}
                  className="ml-auto px-4 py-3 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 hover:from-gray-300 hover:to-gray-400 dark:hover:from-gray-600 dark:hover:to-gray-500 text-gray-800 dark:text-white rounded-xl font-medium transition-colors flex items-center"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </button>
              </div>
            </div>

            {/* Appointments Table */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 overflow-hidden transition-colors">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Appointments for {new Date(selectedDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </h3>
              </div>

              {appointments.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 p-6 rounded-full inline-block mb-6">
                    <Calendar className="w-16 h-16 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No appointments scheduled</h3>
                  <p className="text-gray-600 dark:text-gray-400">Select a different date or create a new appointment.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
                      <tr>
                        <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Time</th>
                        <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                        <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vehicle</th>
                        <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Service</th>
                        <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bay</th>
                        <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white/50 dark:bg-gray-900/50 divide-y divide-gray-200 dark:divide-gray-700">
                      {appointments.map((appointment) => (
                        <tr key={appointment.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                          <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {appointment.appointment_time}
                          </td>
                          <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            <div className="flex items-center">
                              <User className="w-4 h-4 text-gray-400 mr-2" />
                              {appointment.customer_name}
                            </div>
                          </td>
                          <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            <div className="flex items-center">
                              <Car className="w-4 h-4 text-gray-400 mr-2" />
                              {appointment.vehicle_model}
                              {appointment.license_plate && (
                                <span className="ml-2 text-gray-500">({appointment.license_plate})</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            {appointment.service_type}
                          </td>
                          <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            {appointment.service_bay || 'Auto-assigned'}
                          </td>
                          <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(appointment.status)}
                          </td>
                          <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => {
                                  // You can implement edit functionality here
                                  showToast('Edit functionality coming soon!', 'error');
                                }}
                                className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm('Are you sure you want to delete this appointment?')) {
                                    // You can implement delete functionality here
                                    showToast('Delete functionality coming soon!', 'error');
                                  }
                                }}
                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-2 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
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

// Reusable Stat Card Component
const StatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => (
  <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-all duration-300 hover:shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-xl bg-gradient-to-br from-${color}-100 to-${color}-200 dark:from-${color}-900/30 dark:to-${color}-800/30 backdrop-blur-sm`}>
        {icon}
      </div>
    </div>
  </div>
);

export default AppointmentScheduler;