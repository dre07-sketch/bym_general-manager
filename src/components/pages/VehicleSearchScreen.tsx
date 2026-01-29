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
  RefreshCw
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

  // Handle search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    // Trim whitespace from the license plate
    const trimmedLicensePlate = licensePlate.trim();

    if (!trimmedLicensePlate) {
      setError('Please enter a license plate number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Use the trimmed license plate for the API call
      const response = await fetch(`https://ipamanager.bymsystem.com/api/vehicle-search/${encodeURIComponent(trimmedLicensePlate)}`);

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
  const getBadgeVariant = (status: string | undefined): "default" | "secondary" | "destructive" | "outline" | undefined => {
    switch (status?.toLowerCase()) {
      case 'in progress':
        return 'secondary'; // Blue
      case 'inspection':
      case 'ready for inspection':
        return 'secondary'; // Purple (using secondary since warning isn't available)
      case 'inspection failed':
        return 'destructive'; // Red
      case 'awaiting bill':
        return 'outline'; // Yellow (using outline since warning isn't available)
      case 'completed':
        return 'default'; // Green (using default since success isn't available)
      case 'pending':
        return 'outline'; // Gray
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

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">License Plate Search</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Search for a vehicle by license plate to view its service history and current work status
        </p>
      </div>

      {/* Search Form */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="licensePlate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Enter License Plate Number
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                id="licensePlate"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                placeholder="e.g. ABC123"
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                required
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-6 md:mt-8">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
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
                className="px-6 py-3 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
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
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      {/* Search Results */}
      {searchResults && (
        <div className="space-y-6">
          {/* Vehicle Information */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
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
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">VIN</p>
                <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.vin || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Color</p>
                <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.color || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Mileage</p>
                <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.mileage || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Customer</p>
                <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.customer_name}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
                <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.customer_phone}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                <p className="font-medium text-gray-900 dark:text-white">{searchResults.vehicle.customer_email}</p>
              </div>
            </div>

            {searchResults.vehicle.image_url && (
              <div className="mt-6">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Vehicle Image</p>
                <img
                  src={searchResults.vehicle.image_url}
                  alt="Vehicle"
                  className="max-w-full h-auto rounded-lg border border-gray-200 dark:border-gray-700"
                />
              </div>
            )}
          </div>

          {/* Active Tickets Summary */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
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
                <FileText className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">This vehicle has no active service tickets.</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  All service work has been completed or no work has been started.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {searchResults.tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => openTicketDetails(ticket)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300">
                          {ticket.mechanic_assign || ticket.outsource_mechanic || 'Not assigned'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300">
                          {ticket.inspector_assign || 'Not assigned'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300">
                          {ticket.ordered_parts.length} parts used
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300">
                          {formatDate(ticket.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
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
          size="lg"
        >
          <div className="space-y-6">
            {/* Ticket Header */}
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedTicket.title}</h3>
                <Badge variant={getBadgeVariant(selectedTicket.status)}>
                  {selectedTicket.status}
                </Badge>
              </div>
              <p className="text-gray-700 dark:text-gray-300">{selectedTicket.description}</p>
            </div>

            {/* Ticket Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Service Details</h4>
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

              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assignments</h4>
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
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Progress Logs</h4>
                <div className="space-y-3">
                  {selectedTicket.progress_logs.map((log) => (
                    <div key={log.id} className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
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
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Parts Used</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-gray-300 dark:border-gray-700">
                    <thead className="bg-gray-100 dark:bg-gray-800">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Qty</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Price</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                      {selectedTicket.ordered_parts.map((part) => (
                        <tr key={part.id}>
                          <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{part.name}</td>
                          <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{part.category || 'N/A'}</td>
                          <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{part.quantity}</td>
                          <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">${part.price.toFixed(2)}</td>
                          <td className="px-4 py-2">
                            <span className={`text-xs px-2 py-1 rounded-full ${part.status === 'given' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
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
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Inspection Details</h4>
                <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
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
                      <p className="text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-800 p-3 rounded-lg">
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
                className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default VehicleSearchScreen;