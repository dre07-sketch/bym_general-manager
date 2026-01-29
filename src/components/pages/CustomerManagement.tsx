import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit,
  Archive,
  Eye,
  Download,
  Phone,
  Mail,
  MapPin,
  Car,
  User,
  FileText,
  Calendar,
  DollarSign,
  Package,
  CheckCircle
} from 'lucide-react';
import Modal from '../ui/Modal';
import Badge from '../ui/badge';
import AddCustomerModal from '../popup/AddCustomerModal';

// Recharts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// TypeScript Interfaces
interface Vehicle {
  id: string;
  make: string;
  model: string;
  year?: number;
  licensePlate: string;
  vin: string;
  color: string;
  mileage?: number;
  imageUrl: string | null;
}

interface ServiceHistoryItem {
  id: number;
  serviceType: string;
  description: string;
  date: string;
  cost: number;
  status: string;
}

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
  isArchived: boolean;
  type: string;
  companyName: string;
  emergencyContact: string;
  totalServices: number;
  image: string | null;
  status: 'active' | 'inactive' | 'pending';
  vehicles: Vehicle[];
  serviceHistory: ServiceHistoryItem[];
}

// Helper function to get the first available image URL from the array
const getImageUrl = (imagePaths: string[] | null | undefined) => {
  if (!imagePaths || !Array.isArray(imagePaths) || imagePaths.length === 0) return null;

  // Return the first available URL from the array
  return imagePaths[0];
};

// === Component ===
const CustomerManagement = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isViewVehiclesModalOpen, setIsViewVehiclesModalOpen] = useState(false);
  const [isServiceHistoryModalOpen, setIsServiceHistoryModalOpen] = useState(false);
  const [serviceHistory, setServiceHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Fetch customers
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await fetch('https://ipamanager.bymsystem.com/api/customers/fetch');
        if (!response.ok) throw new Error(`Failed to fetch: ${response.statusText}`);

        const responseJson = await response.json();
        if (!Array.isArray(responseJson.customers)) {
          throw new Error('Invalid response format: customers is not an array');
        }

        const data = responseJson.customers;

        const transformed: Customer[] = data.map((item: any) => ({
          id: item.customerId,
          name: item.name,
          email: item.email,
          phone: item.phone,
          address: item.address || '',
          notes: item.notes || '',
          createdAt: item.registrationDate,
          isArchived: false,
          type: item.customerType,
          companyName: item.companyName || '',
          emergencyContact: item.emergencyContact || '',
          totalServices: item.totalServices,
          image: getImageUrl(item.customerImages), // Use helper to get first available URL from array
          status: item.status || 'pending',
          vehicles: (item.vehicles || []).map((v: any) => ({
            id: v.id.toString(),
            make: v.make,
            model: v.model,
            year: v.year ? parseInt(v.year, 10) : undefined,
            licensePlate: v.licensePlate || '',
            vin: v.vin || '',
            color: v.color || '',
            mileage: v.mileage ? parseInt(v.mileage, 10) : undefined,
            imageUrl: getImageUrl(v.imageUrls), // Use helper to get first available URL from array
          })),
          serviceHistory: (item.serviceHistory || []).map((s: any) => ({
            id: s.id,
            serviceType: s.serviceType,
            description: s.description,
            date: s.date,
            cost: s.cost,
            status: s.status,
          })),
        }));

        setCustomers(transformed);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  // Chart Data
  const statusCounts = customers.reduce(
    (acc, c) => {
      if (c.status === 'active' || c.status === 'inactive' || c.status === 'pending') {
        acc[c.status]++;
      }
      return acc;
    },
    { active: 0, inactive: 0, pending: 0 } as Record<string, number>
  );

  const statusChartData = [
    { name: 'Active', count: statusCounts.active, color: '#10B981' },
    { name: 'Inactive', count: statusCounts.inactive, color: '#EF4444' },
    { name: 'Pending', count: statusCounts.pending, color: '#F59E0B' },
  ];

  const monthlyData: Record<string, number> = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
    monthlyData[key] = 0;
  }

  customers.forEach((c) => {
    const key = new Date(c.createdAt).toLocaleString('default', { month: 'short', year: '2-digit' });
    if (key in monthlyData) {
      monthlyData[key]++;
    }
  });

  const monthlyChartData = Object.keys(monthlyData).map((month) => ({
    month,
    newCustomers: monthlyData[month],
  }));

  // Filtered customers
  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm)
  );

  // Handlers
  const handleAddCustomer = () => setIsAddModalOpen(true);

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsViewModalOpen(true);
  };

  const handleViewVehicles = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsViewVehiclesModalOpen(true);
  };

  const updateCustomerStatus = async (id: number, customerType: string, status: Customer['status']) => {
    try {
      // Map frontend 'inactive' to DB 'deactivated' for individuals
      let dbStatus: string = status;
      if (status === 'inactive' && customerType === 'individual') {
        dbStatus = 'deactivated';
      }

      const res = await fetch('https://ipamanager.bymsystem.com/api/customers/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: id,
          customerType: customerType,
          status: dbStatus
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to update status');
      }

      // Update local state
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
              ...c,
              status: status // Keep frontend-friendly 'inactive'
            }
            : c
        )
      );

      if (selectedCustomer?.id === id) {
        setSelectedCustomer({
          ...selectedCustomer,
          status: status
        });
      }
    } catch (err) {
      console.error('Update status error:', err);
      alert(`Failed to update status: ${err.message}`);
    }
  };

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsEditModalOpen(true);
  };

  // Fetch Service History
  const fetchServiceHistory = async (customerId: number) => {
    setLoadingHistory(true);
    try {
      const response = await fetch(`https://ipamanager.bymsystem.com/api/tickets/customer/${customerId}`);
      if (!response.ok) throw new Error();

      const data = await response.json();
      setServiceHistory(data);
      setIsServiceHistoryModalOpen(true);
    } catch (err) {
      console.error('Error fetching service history:', err);
      alert('Failed to load service history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading customers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20 min-h-screen">
        <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">Error Loading Customers</h2>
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

      <div className="w-full relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 md:mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Customer Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage customer information and service history
            </p>
          </div>
          <div className="flex space-x-3">
            <button className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center">
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </button>
            <button
              onClick={handleAddCustomer}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </button>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          {/* Bar Chart */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Customer Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis allowDecimals={false} stroke="#6b7280" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Line Chart */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Registrations (Last 6 Months)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis allowDecimals={false} stroke="#6b7280" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Line type="monotone" dataKey="newCustomers" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors flex flex-col">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Status Distribution</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#888"
                  dataKey="count"
                  label={({ name, percent }) => {
                    if (!percent) return name;
                    return `${name} ${(percent * 100).toFixed(0)}%`;
                  }}
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  formatter={(value) => [value, 'Customers']}
                  labelStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center mt-4 space-x-4 text-sm">
              {statusChartData.map((item) => (
                <div key={item.name} className="flex items-center">
                  <span
                    className="inline-block w-3 h-3 rounded-full mr-1"
                    style={{ backgroundColor: item.color }}
                  ></span>
                  <span className="text-gray-700 dark:text-gray-300">
                    {item.name}: <strong>{item.count}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 mb-6 md:mb-8 transition-colors">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>
            <select className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">All Customers</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Customer List */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 overflow-hidden mb-6 md:mb-8 transition-colors">
          <div className="px-4 md:px-6 py-4 border-b border-white/20 dark:border-white/10">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Customer List</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/20 dark:divide-white/10">
              <thead className="bg-white/50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Contact Info
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Vehicles
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Last Service
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/20 dark:divide-white/10">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-white/30 dark:hover:bg-gray-800/30 transition-colors">
                    {/* Customer Image */}
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {customer.image ? (
                          <img
                            src={customer.image}
                            alt={customer.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-md mr-3"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40';
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-md mr-3">
                            <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{customer.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">ID: {customer.id}</div>
                        </div>
                      </div>
                    </td>

                    {/* Contact Info */}
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-900 dark:text-white">
                          <Phone className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                          {customer.phone}
                        </div>
                        <div className="flex items-center text-sm text-gray-900 dark:text-white">
                          <Mail className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                          {customer.email}
                        </div>
                      </div>
                    </td>

                    {/* Vehicles */}
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900 dark:text-white">
                        <Car className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                        {customer.vehicles.length} vehicle(s)
                      </div>
                      <button
                        onClick={() => handleViewVehicles(customer)}
                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 text-xs mt-1 inline-flex items-center"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View Cars
                      </button>
                    </td>

                    {/* Last Service */}
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {customer.serviceHistory.length > 0
                        ? new Date(
                          customer.serviceHistory[customer.serviceHistory.length - 1].date
                        ).toLocaleDateString()
                        : 'No service history'}
                    </td>

                    {/* Status */}
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col space-y-2">
                        <Badge
                          variant={
                            customer.status === 'active'
                              ? 'success'
                              : customer.status === 'pending'
                                ? 'warning'
                                : 'destructive'
                          }
                        >
                          {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
                        </Badge>

                        {/* Status Action Buttons */}
                        {customer.status === 'pending' && (
                          <div className="flex space-x-1">
                            <button
                              onClick={() => updateCustomerStatus(customer.id, customer.type, 'active')}
                              className="text-green-600 hover:text-green-800 text-xs px-2 py-1 bg-green-50 dark:bg-green-900/30 rounded"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updateCustomerStatus(customer.id, customer.type, 'inactive')}
                              className="text-red-600 hover:text-red-800 text-xs px-2 py-1 bg-red-50 dark:bg-red-900/30 rounded"
                            >
                              Reject
                            </button>
                          </div>
                        )}

                        {customer.status === 'active' && (
                          <button
                            onClick={() => updateCustomerStatus(customer.id, customer.type, 'inactive')}
                            className="text-red-600 hover:text-red-800 text-xs px-2 py-1 bg-red-50 dark:bg-red-900/30 rounded"
                          >
                            Deactivate
                          </button>
                        )}

                        {customer.status === 'inactive' && (
                          <button
                            onClick={() => updateCustomerStatus(customer.id, customer.type, 'active')}
                            className="text-green-600 hover:text-green-800 text-xs px-2 py-1 bg-green-50 dark:bg-green-900/30 rounded"
                          >
                            Activate
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex flex-col space-y-2">
                        <button
                          onClick={() => handleViewCustomer(customer)}
                          className="flex items-center text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 p-1 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded transition-colors"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </button>
                        <button
                          onClick={() => fetchServiceHistory(customer.id)}
                          disabled={loadingHistory}
                          className="flex items-center text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 p-1 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded transition-colors"
                        >
                          {loadingHistory ? 'Loading...' : (
                            <>
                              <Archive className="w-4 h-4 mr-1" />
                              Service History
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleEditCustomer(customer)}
                          className="flex items-center text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 p-1 hover:bg-green-50 dark:hover:bg-green-900/30 rounded transition-colors"
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddCustomerModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />

      {/* View Customer Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={`Customer Details - ${selectedCustomer?.name}`}
        size="xl"
      >
        {selectedCustomer && (
          <div className="space-y-6 text-left">
            {/* Customer Image Header */}
            <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-gray-200 dark:border-gray-700">
              {selectedCustomer.image ? (
                <img
                  src={selectedCustomer.image}
                  alt={selectedCustomer.name}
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
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedCustomer.name}</h2>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${selectedCustomer.status === 'active'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                  : selectedCustomer.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                  }`}>
                  {selectedCustomer.status.charAt(0).toUpperCase() + selectedCustomer.status.slice(1)}
                </span>
                <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-4">
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <Phone className="w-4 h-4 mr-2" />
                    {selectedCustomer.phone}
                  </div>
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <Mail className="w-4 h-4 mr-2" />
                    {selectedCustomer.email}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30 shadow-sm">
                <div className="flex items-center mb-4">
                  <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                    <Phone className="w-6 h-6" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">Contact Information</h4>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <Phone className="w-5 h-5 text-gray-400 dark:text-gray-500 mr-3" />
                    <span className="text-gray-900 dark:text-white">{selectedCustomer.phone}</span>
                  </div>
                  <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <Mail className="w-5 h-5 text-gray-400 dark:text-gray-500 mr-3" />
                    <span className="text-gray-900 dark:text-white">{selectedCustomer.email}</span>
                  </div>
                  <div className="flex items-start p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <MapPin className="w-5 h-5 text-gray-400 dark:text-gray-500 mr-3 mt-0.5" />
                    <span className="text-gray-900 dark:text-white">{selectedCustomer.address}</span>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 p-6 rounded-2xl border border-green-100 dark:border-green-800/30 shadow-sm">
                <div className="flex items-center mb-4">
                  <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
                    <User className="w-6 h-6" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">Account Information</h4>
                </div>
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Customer ID:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{selectedCustomer.id}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Member Since:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">
                      {new Date(selectedCustomer.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Status:</span>
                    <Badge
                      variant={
                        selectedCustomer.status === 'active'
                          ? 'success'
                          : selectedCustomer.status === 'pending'
                            ? 'warning'
                            : 'destructive'
                      }
                    >
                      {selectedCustomer.status.charAt(0).toUpperCase() + selectedCustomer.status.slice(1)}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {selectedCustomer.notes && (
              <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/30 dark:to-amber-900/30 p-6 rounded-2xl border border-yellow-100 dark:border-yellow-800/30 shadow-sm">
                <div className="flex items-center mb-4">
                  <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 text-white shadow-lg">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">Notes</h4>
                </div>
                <p className="text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-800/50 p-3 rounded-xl backdrop-blur-sm">
                  {selectedCustomer.notes}
                </p>
              </div>
            )}

            <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/30 dark:to-violet-900/30 p-6 rounded-2xl border border-purple-100 dark:border-purple-800/30 shadow-sm">
              <div className="flex items-center mb-4">
                <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-lg">
                  <Archive className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white">Service History</h4>
              </div>
              {selectedCustomer.serviceHistory.length > 0 ? (
                <div className="space-y-3">
                  {selectedCustomer.serviceHistory.map((service) => (
                    <div
                      key={service.id}
                      className="border border-white/20 dark:border-white/10 rounded-xl p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium text-gray-900 dark:text-white">{service.serviceType}</h5>
                        <Badge variant="info">
                          {service.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{service.description}</p>
                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                        <span>{new Date(service.date).toLocaleDateString()}</span>
                        <span>${service.cost.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">No service history available</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* View Vehicles Modal */}
      <Modal
        isOpen={isViewVehiclesModalOpen}
        onClose={() => setIsViewVehiclesModalOpen(false)}
        title={`Vehicles - ${selectedCustomer?.name}`}
        size="lg"
      >
        {selectedCustomer && selectedCustomer.vehicles.length > 0 ? (
          <div className="space-y-6">
            <div className="flex items-center mb-6">
              <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
                <Car className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Vehicle Information</h3>
            </div>

            <div className="space-y-4">
              {selectedCustomer.vehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30 shadow-sm"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-6">
                    {vehicle.imageUrl ? (
                      <img
                        src={vehicle.imageUrl}
                        alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                        className="w-24 h-24 object-cover rounded-xl shadow-md"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/64';
                        }}
                      />
                    ) : (
                      <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-800/30 dark:to-indigo-800/30 rounded-xl flex items-center justify-center shadow-md">
                        <Car className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                      </div>
                    )}

                    <div className="flex-1 space-y-4">
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-24">Plate:</span>
                          <span className="text-gray-900 dark:text-white">{vehicle.licensePlate || 'N/A'}</span>
                        </div>
                        <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-24">Color:</span>
                          <span className="text-gray-900 dark:text-white">{vehicle.color || 'N/A'}</span>
                        </div>
                        <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-24">VIN:</span>
                          <span className="text-gray-900 dark:text-white font-mono text-sm">{vehicle.vin || 'N/A'}</span>
                        </div>
                        <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-24">Mileage:</span>
                          <span className="text-gray-900 dark:text-white">{vehicle.mileage?.toLocaleString() || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="inline-block p-4 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800/30 dark:to-gray-700/30 mb-4">
              <Car className="w-12 h-12 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-lg">No vehicles registered</p>
          </div>
        )}

        <div className="flex justify-end pt-6 border-t border-white/20 dark:border-white/10">
          <button
            onClick={() => setIsViewVehiclesModalOpen(false)}
            className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Close
          </button>
        </div>
      </Modal>

      {/* Service History Modal */}
      <Modal
        isOpen={isServiceHistoryModalOpen}
        onClose={() => setIsServiceHistoryModalOpen(false)}
        title={`Service History - ${selectedCustomer?.name}`}
        size="xl"
      >
        {loadingHistory ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600 dark:text-gray-300">Loading service history...</p>
          </div>
        ) : serviceHistory.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-block p-4 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800/30 dark:to-gray-700/30 mb-4">
              <Archive className="w-12 h-12 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-lg">No service history found.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center mb-6">
              <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-lg">
                <Archive className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Service History</h3>
            </div>

            <div className="space-y-6 max-h-96 overflow-y-auto pr-2">
              {serviceHistory.map((ticket) => (
                <div
                  key={ticket.ticket_number}
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30 shadow-sm"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white">{ticket.title}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        #{ticket.ticket_number} • {new Date(ticket.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        ticket.status === 'completed'
                          ? 'success'
                          : ticket.status === 'in progress'
                            ? 'info'
                            : 'warning'
                      }
                    >
                      {ticket.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                      <Car className="w-5 h-5 mr-3 text-blue-600 dark:text-blue-400" />
                      <div>
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Vehicle:</span>
                        <span className="ml-2 text-gray-900 dark:text-white">{ticket.vehicle_info} ({ticket.license_plate})</span>
                      </div>
                    </div>
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                      <User className="w-5 h-5 mr-3 text-green-600 dark:text-green-400" />
                      <div>
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Mechanic:</span>
                        <span className="ml-2 text-gray-900 dark:text-white">{ticket.mechanic_assign || 'N/A'}</span>
                      </div>
                    </div>
                    {ticket.outsource_mechanic && (
                      <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                        <User className="w-5 h-5 mr-3 text-purple-600 dark:text-purple-400" />
                        <div>
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Outsource:</span>
                          <span className="ml-2 text-gray-900 dark:text-white">{ticket.outsource_mechanic}</span>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                      <User className="w-5 h-5 mr-3 text-yellow-600 dark:text-yellow-400" />
                      <div>
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Inspector:</span>
                        <span className="ml-2 text-gray-900 dark:text-white">{ticket.inspector_assign || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center mb-2">
                      <FileText className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400" />
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Description:</span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-800/50 p-3 rounded-xl backdrop-blur-sm">
                      {ticket.description}
                    </p>
                  </div>

                  {ticket.parts && ticket.parts.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center mb-3">
                        <Package className="w-5 h-5 mr-2 text-orange-600 dark:text-orange-400" />
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Parts Ordered</span>
                      </div>
                      <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl backdrop-blur-sm space-y-2">
                        {ticket.parts.map((part, idx) => (
                          <div key={idx} className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-300">
                            <span>{part.quantity}x {part.name} ({part.status})</span>
                            <span>{new Date(part.ordered_at).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {ticket.inspection && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 p-4 rounded-xl border border-green-100 dark:border-green-800/30">
                      <div className="flex items-center mb-3">
                        <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <h5 className="text-lg font-bold text-gray-900 dark:text-white">Inspection</h5>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700 dark:text-gray-300">
                        <div className="p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Status:</span>
                          <span className="ml-2 text-gray-900 dark:text-white">{ticket.inspection.status}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Date:</span>
                          <span className="ml-2 text-gray-900 dark:text-white">{new Date(ticket.inspection.date).toLocaleDateString()}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Issue Resolved:</span>
                          <span className="ml-2 text-gray-900 dark:text-white">{ticket.inspection.main_issue_resolved ? 'Yes' : 'No'}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Reassembly Verified:</span>
                          <span className="ml-2 text-gray-900 dark:text-white">{ticket.inspection.reassembly_verified ? 'Yes' : 'No'}</span>
                        </div>
                        {ticket.inspection.notes && (
                          <div className="md:col-span-2 p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Notes:</span>
                            <span className="ml-2 text-gray-900 dark:text-white">{ticket.inspection.notes}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-6 border-t border-white/20 dark:border-white/10">
          <button
            onClick={() => setIsServiceHistoryModalOpen(false)}
            className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Close
          </button>
        </div>
      </Modal>

      {/* Edit Customer Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Customer"
        size="lg"
      >
        {selectedCustomer && (
          <EditCustomerForm
            customer={selectedCustomer}
            onSave={(updatedCustomer) => {
              setCustomers(prev =>
                prev.map(c => c.id === updatedCustomer.id ? updatedCustomer : c)
              );
              setIsEditModalOpen(false);
            }}
            onCancel={() => setIsEditModalOpen(false)}
          />
        )}
      </Modal>
    </div >
  );
};

// Edit Customer Form Component
interface EditCustomerFormProps {
  customer: Customer;
  onSave: (updatedCustomer: Customer) => void;
  onCancel: () => void;
}

const EditCustomerForm = ({ customer, onSave, onCancel }: EditCustomerFormProps) => {
  const [formData, setFormData] = useState<Customer>(customer);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`https://ipamanager.bymsystem.com/api/customers/${customer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          notes: formData.notes,
          emergencyContact: formData.emergencyContact,
        }),
      });
      if (!res.ok) throw new Error('Failed to update customer');
      onSave(formData);
    } catch (err) {
      alert('Failed to save changes');
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
        <input
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
        />
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          Save Changes
        </button>
      </div>
    </form>
  );
};

export default CustomerManagement;