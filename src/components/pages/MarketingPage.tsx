import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Search,
  Users,
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import Modal from '../ui/Modal';
import Badge from '../ui/badge';

// TypeScript Interfaces
interface MarketingContact {
  id: number;
  marketing_activity_id: number;
  name: string;
  phone: string;
  address: string;
  company: string;
  email: string;
  created_at: string;
}

interface MarketingActivity {
  id: number;
  date: string;
  activities: string;
  location: string;
  follow_up_required: number;
  follow_up_date: string | null;
  follow_up_notes: string;
  status: string;
  created_at: string;
  updated_at: string;
  contacts?: MarketingContact[];
}

interface ApiResponse {
  success: boolean;
  data: MarketingActivity[];
  message: string;
  pagination?: {
    page: number;
    pages: number;
    total: number;
    limit: number;
  };
}

const MarketingPage: React.FC = () => {
  const [activities, setActivities] = useState<MarketingActivity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<MarketingActivity | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch marketing activities
  const fetchActivities = async (page: number = 1) => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      });

      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await fetch(`https://ipamanager.bymsystem.com/api/marketing/activities?${params.toString()}`);

      if (!response.ok) {
        throw new Error('Failed to fetch marketing activities');
      }

      const data: ApiResponse = await response.json();

      if (data.success) {
        setActivities(data.data);
        setTotalPages(data.pagination?.pages || 1);
        setCurrentPage(page);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      console.error('Error fetching marketing activities:', err);
      setError(err instanceof Error ? err.message : 'Failed to load marketing activities');
      showToast('Failed to load marketing activities. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch contacts for selected activity
  const fetchContacts = async (activityId: number) => {
    try {
      const response = await fetch(`https://ipamanager.bymsystem.com/api/marketing/contacts/${activityId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch marketing contacts');
      }

      const data = await response.json();

      if (data.success) {
        return data.data;
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      console.error('Error fetching marketing contacts:', err);
      return [];
    }
  };

  // Load activities on component mount
  useEffect(() => {
    fetchActivities(currentPage);
  }, [currentPage, statusFilter]);

  // Handle view activity
  const handleViewActivity = async (activity: MarketingActivity) => {
    const contacts = await fetchContacts(activity.id);
    setSelectedActivity({
      ...activity,
      contacts
    });
    setIsModalOpen(true);
  };

  // Handle add new activity
  const handleAddActivity = () => {
    setIsAddModalOpen(true);
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    fetchActivities(page);
  };

  // Handle status filter change
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Filter activities based on search term
  const filteredActivities = activities.filter(activity =>
    activity.activities.toLowerCase().includes(searchTerm.toLowerCase()) ||
    activity.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    activity.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats calculation
  const totalActivities = activities.length;
  const completedActivities = activities.filter(a => a.status === 'completed').length;
  const pendingActivities = activities.filter(a => a.status === 'awaiting-follow-up').length;
  const inProgressActivities = activities.filter(a => a.status === 'in-progress').length;

  if (loading && activities.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading marketing activities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-6 transition-colors">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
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
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Marketing Activities
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Track and manage all marketing activities and contacts
            </p>
          </div>
          <button
            onClick={handleAddActivity}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Activity
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Activities"
            value={totalActivities}
            icon={<Calendar className="w-8 h-8 text-blue-600 dark:text-blue-400" />}
            color="blue"
          />
          <StatCard
            title="Completed"
            value={completedActivities}
            icon={<CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />}
            color="green"
          />
          <StatCard
            title="Pending Follow-up"
            value={pendingActivities}
            icon={<AlertCircle className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />}
            color="yellow"
          />
          <StatCard
            title="In Progress"
            value={inProgressActivities}
            icon={<MapPin className="w-8 h-8 text-purple-600 dark:text-purple-400" />}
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

        {/* Filters */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-6 transition-colors mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={handleStatusChange}
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
              >
                <option value="">All Status</option>
                <option value="awaiting-follow-up">Awaiting Follow-up</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="lost">Lost</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search activities..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Marketing Activities Table */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 overflow-hidden transition-colors">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Marketing Activities ({activities.length} total)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Activities</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Follow-up</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white/50 dark:bg-gray-900/50 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredActivities.map((activity) => (
                  <tr key={activity.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {new Date(activity.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      <div className="max-w-xs truncate">{activity.activities}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                        {activity.location}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge
                        variant={
                          activity.status === 'completed' ? 'secondary' :
                            activity.status === 'lost' ? 'destructive' :
                              activity.status === 'in-progress' ? 'outline' : 'default'
                        }
                      >
                        {activity.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {activity.follow_up_required ? (
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 text-blue-500 mr-1" />
                          {activity.follow_up_date ? new Date(activity.follow_up_date).toLocaleDateString() : 'Pending'}
                        </div>
                      ) : (
                        <span className="text-gray-500">Not required</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewActivity(activity)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => showToast('Edit functionality coming soon!', 'error')}
                          className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-2 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => showToast('Delete functionality coming soon!', 'error')}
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

          {/* Empty State */}
          {filteredActivities.length === 0 && (
            <div className="p-12 text-center">
              <div className="bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 p-6 rounded-full inline-block mb-6">
                <Calendar className="w-16 h-16 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No marketing activities found</h3>
              <p className="text-gray-600 dark:text-gray-400">Try changing your search criteria or create a new activity.</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* View Activity Modal */}
        {selectedActivity && (
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={`Marketing Activity #${selectedActivity.id}`}
            size="xl"
            className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-2xl border border-white/30 dark:border-white/10"
          >
            <div className="space-y-6 text-left">
              {/* Activity Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-5 rounded-xl border border-blue-200 dark:border-blue-800 shadow-sm">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                    Activity Details
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Date:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedActivity.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Location:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedActivity.location}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Status:</span>
                      <Badge
                        variant={
                          selectedActivity.status === 'completed' ? 'success' :
                            selectedActivity.status === 'lost' ? 'destructive' :
                              selectedActivity.status === 'in-progress' ? 'warning' : 'default'
                        }
                      >
                        {selectedActivity.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Follow-up Required:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedActivity.follow_up_required ? 'Yes' : 'No'}
                      </span>
                    </div>
                    {selectedActivity.follow_up_date && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Follow-up Date:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {new Date(selectedActivity.follow_up_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/30 dark:to-violet-900/30 p-5 rounded-xl border border-purple-200 dark:border-purple-800 shadow-sm">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-purple-500" />
                    Follow-up Information
                  </h4>
                  <div className="space-y-3">
                    {selectedActivity.follow_up_notes && (
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Notes:</span>
                        <p className="mt-1 text-gray-900 dark:text-white">{selectedActivity.follow_up_notes}</p>
                      </div>
                    )}
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Created:</span>
                      <p className="mt-1 text-gray-900 dark:text-white">
                        {new Date(selectedActivity.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
                      <p className="mt-1 text-gray-900 dark:text-white">
                        {new Date(selectedActivity.updated_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activities Description */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Activities Description</h4>
                <p className="text-gray-900 dark:text-white whitespace-pre-line">{selectedActivity.activities}</p>
              </div>

              {/* Contacts */}
              {selectedActivity.contacts && selectedActivity.contacts.length > 0 && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 p-5 rounded-xl border border-green-200 dark:border-green-800 shadow-sm">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <Users className="w-5 h-5 mr-2 text-green-500" />
                    Contacts ({selectedActivity.contacts.length})
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead>
                        <tr>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Name</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Company</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Phone</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Email</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Address</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {selectedActivity.contacts.map((contact) => (
                          <tr key={contact.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{contact.name}</td>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{contact.company || 'N/A'}</td>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{contact.phone}</td>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{contact.email || 'N/A'}</td>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{contact.address}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl transition-colors font-medium"
                >
                  Close
                </button>
                <button
                  onClick={() => showToast('Edit functionality coming soon!', 'error')}
                  className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 font-medium shadow-md hover:shadow-lg"
                >
                  Edit Activity
                </button>
              </div>
            </div>
          </Modal>
        )}

        {/* Add Activity Modal (Placeholder) */}
        {isAddModalOpen && (
          <Modal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            title="Add New Marketing Activity"
            size="lg"
            className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-2xl border border-white/30 dark:border-white/10"
          >
            <div className="space-y-6 text-left">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-8 rounded-xl text-center">
                <div className="bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 p-6 rounded-full inline-block mb-6">
                  <Plus className="w-16 h-16 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Feature Coming Soon!</h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                  The ability to add new marketing activities will be available in a future update.
                </p>
              </div>
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => showToast('Save functionality coming soon!', 'error')}
                  className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 font-medium shadow-md hover:shadow-lg"
                >
                  Save Activity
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

// Reusable Stat Card Component
const StatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => (
  <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-6 transition-all duration-300 hover:shadow-lg">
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

export default MarketingPage;