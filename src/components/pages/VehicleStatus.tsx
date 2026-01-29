import React, { useState } from 'react';
import {
  Search,
  Car,
  Wrench,
  User,
  Clock,
  Package,
  AlertTriangle,
  FileText,
  Eye,
  RefreshCw,
  Calendar,
  BarChart2,
  TrendingUp,
  Briefcase
} from 'lucide-react';
import Badge from '../ui/badge';
import Modal from '../ui/Modal';

// === TypeScript Interfaces ===
interface Vehicle {
  vehicle_id: number;
  customer_id: string;
  make: string;
  model: string;
  year: string;
  license_plate: string;
  vin: string | null;
  color: string | null;
  mileage: string | null;
  image_url: string | null;
  customer_name: string;
  company_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  individual_customer_id: string | null;
  company_customer_id: string | null;
}

interface OrderedPart {
  id: number;
  item_id: string;
  name: string;
  category: string | null;
  sku: string | null;
  price: number;
  quantity: number;
  status: string;
  ordered_at: string;
}

interface ProgressLog {
  id: number;
  date: string;
  time: string;
  status: string;
  description: string | null;
  created_at: string;
}

interface DisassembledPart {
  id: number;
  part_name: string;
  condition: string;
  status: string;
  notes: string | null;
  logged_at: string;
  reassembly_verified: string | null;
}

interface Inspection {
  id: number;
  main_issue_resolved: string;
  reassembly_verified: string;
  general_condition: string;
  notes: string | null;
  inspection_date: string | null;
  inspection_status: string | null;
  created_at: string;
  updated_at: string;
  check_oil_leaks: string | null;
  check_engine_air_filter_oil_coolant_level: string | null;
  check_brake_fluid_levels: string | null;
  check_gluten_fluid_levels: string | null;
  check_battery_timing_belt: string | null;
  check_tire: string | null;
  check_tire_pressure_rotation: string | null;
  check_lights_wiper_horn: string | null;
  check_door_locks_central_locks: string | null;
  check_customer_work_order_reception_book: string | null;
}

interface OutsourcedPart {
  auto_id: number;
  id: string;
  name: string;
  category: string;
  sku: string | null;
  price: number | null;
  quantity: number;
  source_shop: string;
  status: string;
  requested_at: string;
  received_at: string | null;
  notes: string | null;
  updated_at: string;
}

interface OutsourcedMechanic {
  id: number;
  mechanic_name: string;
  phone: string | null;
  payment: number;
  payment_method: string;
  work_done: string;
  notes: string | null;
  created_at: string;
}

interface ServiceTicket {
  id: number;
  ticket_number: string;
  customer_type: string;
  customer_name: string;
  title: string;
  description: string;
  priority: string;
  type: string;
  urgency_level: string | null;
  status: string;
  appointment_id: string | null;
  outsource_mechanic: string | null;
  inspector_assign: string | null;
  created_at: string;
  updated_at: string;
  completion_date: string | null;
  estimated_completion_date: string | null;
  mechanic_assign: string | null;
  mechanic_id: number | null;
  ordered_parts: OrderedPart[];
  progress_logs: ProgressLog[];
  disassembled_parts: DisassembledPart[];
  inspection: Inspection | null;
  outsourced_parts: OutsourcedPart[];
  outsourced_mechanic: OutsourcedMechanic | null;
}

interface VehicleSearchResponse {
  success: boolean;
  vehicle: Vehicle;
  tickets: ServiceTicket[];
  total_active_tickets: number;
}

interface ApiError {
  error: string;
}

// === Main Component ===
const VehicleSearchScreen: React.FC = () => {
  const [licensePlate, setLicensePlate] = useState<string>('');
  const [searchResults, setSearchResults] = useState<VehicleSearchResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licensePlate.trim()) {
      setError('Please enter a license plate number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`https://ipamanager.bymsystem.com/api/vehicle-search/${encodeURIComponent(licensePlate)}`);

      if (!response.ok) {
        const errorData: ApiError = await response.json();
        if (response.status === 404) {
          throw new Error(errorData.error || 'Vehicle not found with this license plate');
        }
        throw new Error(errorData.error || 'Failed to fetch vehicle data');
      }

      const data: VehicleSearchResponse = await response.json();
      setSearchResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
      setSearchResults(null);
    } finally {
      setLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString: string | null): string => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status color - Updated to return compatible Badge variants
  const getBadgeVariant = (status: string | undefined): "default" | "secondary" | "destructive" | "outline" | "warning" | "info" | "success" | undefined => {
    switch (status?.toLowerCase()) {
      case 'in progress':
        return 'info';
      case 'inspection':
      case 'ready for inspection':
        return 'warning';
      case 'inspection failed':
        return 'destructive';
      case 'awaiting bill':
        return 'warning';
      case 'completed':
        return 'success';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  // Open ticket details modal
  const openTicketDetails = (ticket: ServiceTicket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
  };

  // Clear search
  const clearSearch = () => {
    setLicensePlate('');
    setSearchResults(null);
    setError('');
  };

  // Stats calculation
  const totalVehiclesSearched = searchResults ? 1 : 0;
  const totalActiveTickets = searchResults ? searchResults.total_active_tickets : 0;
  const totalPartsUsed = searchResults ? searchResults.tickets.reduce((sum, ticket) => sum + ticket.ordered_parts.length, 0) : 0;
  const completedTickets = searchResults ? searchResults.tickets.filter(t => t.status === 'completed').length : 0;

  // Status distribution for charts
  const statusData = searchResults ? [
    { name: 'In Progress', count: searchResults.tickets.filter(t => t.status === 'in progress').length, color: '#3B82F6' },
    { name: 'Inspection', count: searchResults.tickets.filter(t => t.status === 'inspection' || t.status === 'ready for inspection').length, color: '#10B981' },
    { name: 'Awaiting Bill', count: searchResults.tickets.filter(t => t.status === 'awaiting bill').length, color: '#F59E0B' },
    { name: 'Completed', count: searchResults.tickets.filter(t => t.status === 'completed').length, color: '#8B5CF6' },
    { name: 'Other', count: searchResults.tickets.filter(t => !['in progress', 'inspection', 'ready for inspection', 'awaiting bill', 'completed'].includes(t.status)).length, color: '#6B7280' }
  ] : [];

  // Service type distribution
  const serviceTypeData = searchResults ? [
    { name: 'Repair', count: searchResults.tickets.filter(t => t.type === 'repair').length, color: '#EF4444' },
    { name: 'Maintenance', count: searchResults.tickets.filter(t => t.type === 'maintenance').length, color: '#3B82F6' },
    { name: 'Inspection', count: searchResults.tickets.filter(t => t.type === 'inspection').length, color: '#10B981' },
    { name: 'Other', count: searchResults.tickets.filter(t => !['repair', 'maintenance', 'inspection'].includes(t.type)).length, color: '#8B5CF6' }
  ] : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-4 md:p-6 transition-colors">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 md:mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Vehicle Search
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Search for a vehicle by license plate to view its service history and current work status
            </p>
          </div>
          <div className="bg-white/20 dark:bg-gray-800/30 p-3 rounded-xl">
            <Car className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <DashboardCard
            title="Vehicles Searched"
            value={totalVehiclesSearched}
            icon={<Car className="w-8 h-8 text-blue-600 dark:text-blue-400" />}
            color="blue"
            trend=""
          />
          <DashboardCard
            title="Active Tickets"
            value={totalActiveTickets}
            icon={<Wrench className="w-8 h-8 text-green-600 dark:text-green-400" />}
            color="green"
            trend=""
          />
          <DashboardCard
            title="Parts Used"
            value={totalPartsUsed}
            icon={<Package className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />}
            color="yellow"
            trend=""
          />
          <DashboardCard
            title="Completed Jobs"
            value={completedTickets}
            icon={<Briefcase className="w-8 h-8 text-purple-600 dark:text-purple-400" />}
            color="purple"
            trend=""
          />
        </div>

        {/* Search Form */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 mb-6 md:mb-8 transition-colors">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="licensePlate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Enter License Plate Number
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  id="licensePlate"
                  value={licensePlate}
                  onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                  placeholder="e.g. ABC123"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  required
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-6 md:mt-8">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-blue-400 disabled:to-indigo-400 text-white rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Search
                  </>
                )}
              </button>
              {searchResults && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="px-6 py-3 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 hover:from-gray-300 hover:to-gray-400 dark:hover:from-gray-600 dark:hover:to-gray-500 text-gray-800 dark:text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  New Search
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/20 dark:to-rose-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        {/* Charts */}
        {searchResults && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
            {/* Status Distribution Chart */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <BarChart2 className="w-5 h-5 mr-2 text-blue-600" />
                Status Distribution
              </h3>
              <div className="space-y-3">
                {statusData.map((status, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: status.color }}></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{status.name}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{status.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Service Type Chart */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                Service Type Distribution
              </h3>
              <div className="space-y-3">
                {serviceTypeData.map((service, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: service.color }}></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{service.name}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{service.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Search Results */}
        {searchResults && (
          <div className="space-y-6">
            {/* Vehicle Information */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-6 transition-colors">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100/60 dark:from-blue-900/50 dark:to-indigo-800/30 backdrop-blur-sm shadow-lg">
                  <Car className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {searchResults.vehicle.make} {searchResults.vehicle.model} ({searchResults.vehicle.year})
                  </h2>
                  <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                    License Plate: {searchResults.vehicle.license_plate}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">VIN</p>
                  <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.vin || 'N/A'}</p>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Color</p>
                  <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.color || 'N/A'}</p>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Mileage</p>
                  <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.mileage || 'N/A'}</p>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer</p>
                  <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.customer_name}</p>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Phone</p>
                  <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.customer_phone}</p>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Email</p>
                  <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.customer_email}</p>
                </div>
              </div>

              {searchResults.vehicle.image_url && (
                <div className="mt-6">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Vehicle Image</p>
                  <img
                    src={searchResults.vehicle.image_url}
                    alt="Vehicle"
                    className="max-w-full h-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm"
                  />
                </div>
              )}
            </div>

            {/* Active Tickets Summary */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-6 transition-colors">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Active Service Tickets ({searchResults.total_active_tickets})
                </h3>
                {searchResults.total_active_tickets === 0 && (
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    No active tickets found for this vehicle
                  </div>
                )}
              </div>

              {searchResults.tickets.length === 0 ? (
                <div className="text-center py-8">
                  <div className="bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 p-6 rounded-full inline-block mb-4">
                    <FileText className="w-16 h-16 text-blue-500" />
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">This vehicle has no active service tickets.</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    All service work has been completed or no work has been started.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="border border-white/20 dark:border-white/10 rounded-xl p-4 hover:shadow-md transition-all duration-300 cursor-pointer bg-white/30 dark:bg-gray-800/30 backdrop-blur-sm"
                      onClick={() => openTicketDetails(ticket)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100/60 dark:from-indigo-900/50 dark:to-purple-800/30 backdrop-blur-sm shadow-lg">
                            <Wrench className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              #{ticket.ticket_number} - {ticket.title}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {ticket.description.substring(0, 100)}{ticket.description.length > 100 ? '...' : ''}
                            </p>
                          </div>
                        </div>
                        <Badge variant={getBadgeVariant(ticket.status)}>
                          {ticket.status}
                        </Badge>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <User className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                          <span className="text-gray-700 dark:text-gray-300">
                            {ticket.mechanic_assign || ticket.outsource_mechanic || 'Not assigned'}
                          </span>
                        </div>
                        <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <Eye className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                          <span className="text-gray-700 dark:text-gray-300">
                            {ticket.inspector_assign || 'Not assigned'}
                          </span>
                        </div>
                        <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <Package className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                          <span className="text-gray-700 dark:text-gray-300">
                            {ticket.ordered_parts.length} parts used
                          </span>
                        </div>
                        <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                          <Clock className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                          <span className="text-gray-700 dark:text-gray-300">
                            {formatDate(ticket.created_at)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-white/20 dark:border-white/10">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openTicketDetails(ticket);
                          }}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium flex items-center gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Ticket Details Modal */}
        {isModalOpen && selectedTicket && (
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={`Service Ticket #${selectedTicket.ticket_number}`}
            size="2xl"
            className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-2xl border border-white/30 dark:border-white/10"
          >
            <div className="space-y-6">
              {/* Ticket Header */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{selectedTicket.title}</h3>
                  <Badge variant={getBadgeVariant(selectedTicket.status)}>
                    {selectedTicket.status}
                  </Badge>
                </div>
                <p className="text-gray-700 dark:text-gray-300">{selectedTicket.description}</p>
              </div>

              {/* Ticket Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                    <Briefcase className="w-5 h-5 mr-2 text-blue-600" />
                    Service Details
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Priority:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{selectedTicket.priority}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Type:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{selectedTicket.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Urgency:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{selectedTicket.urgency_level || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Created:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{formatDate(selectedTicket.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Updated:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{formatDate(selectedTicket.updated_at)}</span>
                    </div>
                    {selectedTicket.estimated_completion_date && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Est. Completion:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {new Date(selectedTicket.estimated_completion_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                    <User className="w-5 h-5 mr-2 text-green-600" />
                    Assignments
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Mechanic:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedTicket.mechanic_assign || selectedTicket.outsource_mechanic || 'Not assigned'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Inspector:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedTicket.inspector_assign || 'Not assigned'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress Logs */}
              {selectedTicket.progress_logs && selectedTicket.progress_logs.length > 0 && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 p-6 rounded-2xl border border-green-100 dark:border-green-800/30 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-green-600" />
                    Progress Logs
                  </h4>
                  <div className="space-y-3">
                    {selectedTicket.progress_logs.map((log) => (
                      <div key={log.id} className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm p-3 rounded-xl">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-900 dark:text-white">{log.status}</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDate(`${log.date}T${log.time}`)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{log.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ordered Parts */}
              {selectedTicket.ordered_parts && selectedTicket.ordered_parts.length > 0 && (
                <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/30 dark:to-violet-900/30 p-6 rounded-2xl border border-purple-100 dark:border-purple-800/30 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                    <Package className="w-5 h-5 mr-2 text-purple-600" />
                    Parts Used
                  </h4>
                  <div className="overflow-hidden rounded-xl border border-purple-100 dark:border-purple-800/30 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <table className="min-w-full divide-y divide-purple-100 dark:divide-purple-800/30">
                      <thead className="bg-purple-50/50 dark:bg-purple-900/20">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-purple-800 dark:text-purple-300 uppercase tracking-wider">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-purple-800 dark:text-purple-300 uppercase tracking-wider">Category</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-purple-800 dark:text-purple-300 uppercase tracking-wider">Qty</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-purple-800 dark:text-purple-300 uppercase tracking-wider">Price</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-purple-800 dark:text-purple-300 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedTicket.ordered_parts.map((part) => (
                          <tr key={part.id} className="hover:bg-purple-50/30 dark:hover:bg-purple-900/20 transition-colors">
                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{part.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{part.category || 'N/A'}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{part.quantity}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">${part.price.toFixed(2)}</td>
                            <td className="px-4 py-3">
                              <span className={`text-xs px-2 py-1 rounded-full ${part.status === 'given' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                                }`}>
                                {part.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Inspection Details */}
              {selectedTicket.inspection && (
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/30 dark:to-amber-900/30 p-6 rounded-2xl border border-yellow-100 dark:border-yellow-800/30 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-yellow-600" />
                    Inspection Details
                  </h4>
                  <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm p-4 rounded-xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-600 dark:text-gray-400">Main Issue Resolved:</span>
                          <span className={`font-medium ${selectedTicket.inspection.main_issue_resolved === 'Resolved' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                            {selectedTicket.inspection.main_issue_resolved}
                          </span>
                        </div>
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-600 dark:text-gray-400">Reassembly Verified:</span>
                          <span className={`font-medium ${selectedTicket.inspection.reassembly_verified === 'Yes' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                            {selectedTicket.inspection.reassembly_verified}
                          </span>
                        </div>
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-600 dark:text-gray-400">General Condition:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {selectedTicket.inspection.general_condition}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-600 dark:text-gray-400">Inspection Status:</span>
                          <span className={`font-medium ${selectedTicket.inspection.inspection_status === 'pass' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                            {selectedTicket.inspection.inspection_status === 'pass' ? 'Passed' : 'Failed'}
                          </span>
                        </div>
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-600 dark:text-gray-400">Inspection Date:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {selectedTicket.inspection.inspection_date ? new Date(selectedTicket.inspection.inspection_date).toLocaleDateString() : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                    {selectedTicket.inspection.notes && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes:</p>
                        <p className="text-sm text-gray-900 dark:text-white bg-white/50 dark:bg-gray-800/50 p-3 rounded-xl">
                          {selectedTicket.inspection.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 hover:from-gray-300 hover:to-gray-400 dark:hover:from-gray-600 dark:hover:to-gray-500 text-gray-800 dark:text-white rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </Modal>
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

// Reusable Dashboard Card
interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend: string;
}

const DashboardCard = ({ title, value, icon, color, trend }: DashboardCardProps) => {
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
        <div className={`p-3 rounded-xl bg-gradient-to-br from-${color}-100 to-${color}-200 dark:from-${color}-900/30 dark:to-${color}-800/30 backdrop-blur-sm`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default VehicleSearchScreen;