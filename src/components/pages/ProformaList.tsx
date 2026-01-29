// src/components/ProformaList.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Icons
import { Search, FileText, Clock, CheckCircle, XCircle, PieChart as PieChartIcon, BarChart2, TrendingUp, User, Car, Calendar, DollarSign, Package } from 'lucide-react';

// Recharts
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, ResponsiveContainer, Area, AreaChart } from 'recharts';

// === TYPES ===
interface ProformaItem {
  id: number;
  description: string;
  size: string | null;
  quantity: number;
  unit_price: number;
}

interface Proforma {
  id: number;
  proforma_number: string;
  proforma_date: string;
  notes: string | null;
  status: string;
  subtotal: number;
  vat_amount: number;
  total: number;
  created_at: string;
  updated_at: string;
  items: ProformaItem[];

  // Extended fields (for UI)
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  customer_address?: string;
  vehicle?: string;
}

interface ApiResponse {
  success: boolean;
  data: Proforma[];
  message: string;
  pagination?: {
    page: number;
    pages: number;
    total: number;
    limit: number;
  };
}

interface StatsResponse {
  success: boolean;
  data: {
    total: number;
    draft: number;
    awaitingSend: number;
    accepted: number;
    cancelled: number;
  };
  message: string;
}

// === COMPONENT ===
const ProformaList: React.FC = () => {
  const [proformas, setProformas] = useState<Proforma[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProforma, setSelectedProforma] = useState<Proforma | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [stats, setStats] = useState<StatsResponse['data'] | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch proformas
  const fetchProformas = async (page = 1) => {
    try {
      const response = await axios.get<ApiResponse>('https://ipamanager.bymsystem.com/api/proformas', {
        params: { page, limit: 10, search: searchTerm },
      });

      if (response.data.success) {
        setProformas(response.data.data);
        setTotalPages(response.data.pagination?.pages || 1);
        setCurrentPage(page);
      } else {
        setError(response.data.message);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch proformas';
      setError(message);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await axios.get<StatsResponse>('https://ipamanager.bymsystem.com/api/proformas/stats');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchProformas(currentPage), fetchStats()]);
      setLoading(false);
    };
    load();
  }, [currentPage, searchTerm]);

  // Handle pagination
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    fetchProformas(page);
  };

  // ✅ Open Modal — ONLY sets state, NO navigation
  const [modalLoading, setModalLoading] = useState(false);

  const openModal = async (proforma: Proforma) => {
    setModalLoading(true);
    try {
      const response = await axios.get<{ success: boolean; data: ProformaItem[] }>(
        `https://ipamanager.bymsystem.com/api/proformas/${proforma.id}/items`
      );

      if (response.data.success) {
        setSelectedProforma({
          ...proforma,
          items: response.data.data,
        });
      }
    } catch (err) {
      console.error('Failed to fetch proforma items:', err);
      alert('Failed to load proforma details.');
    } finally {
      setModalLoading(false);
    }
  };

  // ✅ Close Modal
  const closeModal = () => {
    console.log('Closing modal');
    setSelectedProforma(null);
  };

  // Filter client-side
  const filtered = proformas.filter((p) =>
    p.proforma_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Charts data
  const statusData = stats
    ? [
        { name: 'Draft', value: stats.draft },
        { name: 'Awaiting Send', value: stats.awaitingSend },
        { name: 'Accepted', value: stats.accepted },
        { name: 'Cancelled', value: stats.cancelled },
      ].filter((d) => d.value > 0)
    : [];

  const COLORS = ['#0088FE', '#FFBB28', '#00C49F', '#FF8042'];

  const monthlyData = Object.entries(
    filtered.reduce<Record<string, number>>((acc, p) => {
      const month = new Date(p.proforma_date).toLocaleDateString('en-GB', { month: 'short' });
      acc[month] = (acc[month] || 0) + p.total;
      return acc;
    }, {})
  ).map(([month, total]) => ({ month, total }));

  const trendData = [...filtered]
    .sort((a, b) => new Date(a.proforma_date).getTime() - new Date(b.proforma_date).getTime())
    .map((p, i) => ({
      date: new Date(p.proforma_date).getDate(),
      total: p.total,
      cumulative: filtered.slice(0, i + 1).reduce((sum, item) => sum + item.total, 0),
    }));

  // Status helpers
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Accepted': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'Cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'Draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
      case 'Awaiting Send': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      default: return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Accepted': return <CheckCircle className="w-4 h-4" />;
      case 'Cancelled': return <XCircle className="w-4 h-4" />;
      case 'Draft': return <FileText className="w-4 h-4" />;
      case 'Awaiting Send': return <Clock className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-Birr from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-lg text-gray-700 dark:text-gray-300">Loading proformas...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="p-6 text-center bg-gradient-to-Birr from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20 min-h-screen">
      <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">Error Loading Proformas</h2>
      <p className="text-gray-600 dark:text-gray-400 mt-2">{error}</p>
      <button
        onClick={() => window.location.reload()}
        className="mt-4 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
      >
        Retry
      </button>
    </div>
  );

  return (
    // Changed: Removed padding and made container full width
    <div className="min-h-screen bg-gradient-to-Birr from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 transition-colors">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Changed: Removed max-width constraint and added full width */}
      <div className="w-full relative z-10 px-4 md:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 pt-6">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Proforma Invoices
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage and track all proforma invoices
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 mb-8 transition-colors">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by proforma # or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            label="Total" 
            value={stats?.total || 0} 
            icon={<FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />} 
            color="blue"
            trend="+5%" 
          />
          <StatCard 
            label="Awaiting Send" 
            value={stats?.awaitingSend || 0} 
            icon={<Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />} 
            color="yellow"
            trend="+2%" 
          />
          <StatCard 
            label="Accepted" 
            value={stats?.accepted || 0} 
            icon={<CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />} 
            color="green"
            trend="+3%" 
          />
          <StatCard 
            label="Cancelled" 
            value={stats?.cancelled || 0} 
            icon={<XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />} 
            color="red"
            trend="-1%" 
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <ChartCard title="Status Distribution" icon={<PieChartIcon className="w-5 h-5 text-blue-600" />}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie dataKey="value" data={statusData} outerRadius={70} label>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${value} invoices`} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Monthly Revenue" icon={<BarChart2 className="w-5 h-5 text-green-600" />}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip formatter={(value: number) => `Birr ${value.toLocaleString()}`} />
                <Bar dataKey="total" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Trend Over Time" icon={<TrendingUp className="w-5 h-5 text-purple-600" />}>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip formatter={(value: number) => `Birr ${value.toLocaleString()}`} />
                <Area type="monotone" dataKey="cumulative" stroke="#82ca9d" fill="url(#colorCumulative)" strokeWidth={2} />
                <Line type="monotone" dataKey="total" stroke="#8884d8" strokeWidth={2} />
                <defs>
                  <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Table */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 overflow-hidden mb-8 transition-colors">
          <div className="px-4 md:px-6 py-4 border-b border-white/20 dark:border-white/10">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Proforma List</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/20 dark:divide-white/10">
              <thead className="bg-white/50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Proforma #</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/20 dark:divide-white/10">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-white/30 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 md:px-6 py-4 text-sm text-gray-900 dark:text-white">{p.id}</td>
                    <td className="px-4 md:px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{p.proforma_number}</td>
                    <td className="px-4 md:px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(p.proforma_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 md:px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">
                      Birr {p.total.toLocaleString()}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(p.status)}`}>
                        {getStatusIcon(p.status)}
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-sm font-medium">
                      <button
                        onClick={() => openModal(p)}  // ✅ Only sets state
                        className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors flex items-center"
                      >
                        View More
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-6 mb-8">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg transition-colors ${
              currentPage === 1 
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            Previous
          </button>
          <span className="text-gray-700 dark:text-gray-300">Page {currentPage} of {totalPages}</span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className={`px-4 py-2 rounded-lg transition-colors ${
              currentPage >= totalPages 
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            Next
          </button>
        </div>
      </div>

      {/* ✅ Modal - Made wider */}
      {selectedProforma && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {modalLoading ? (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600 dark:text-gray-400">Loading proforma details...</p>
              </div>
            ) : (
              <ProformaModalContent proforma={selectedProforma} onClose={closeModal} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// === Modal Content (Separate to avoid re-renders) ===
const ProformaModalContent: React.FC<{ proforma: Proforma; onClose: () => void }> = ({ proforma, onClose }) => {
  return (
    <div className="p-4 md:p-8 text-gray-900 dark:text-white">
      {/* Modal Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
          Proforma: {proforma.proforma_number}
        </h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Customer & Vehicle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-Birr from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-4 md:p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-2 mr-3 rounded-lg bg-gradient-to-Birr from-blue-500 to-indigo-600 text-white shadow-lg">
              <User className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Customer Information</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-24">Name:</span>
              <span className="text-gray-900 dark:text-white">{proforma.customer_name || 'John Doe'}</span>
            </div>
            <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-24">Email:</span>
              <span className="text-gray-900 dark:text-white">{proforma.customer_email || 'john@example.com'}</span>
            </div>
            <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-24">Phone:</span>
              <span className="text-gray-900 dark:text-white">{proforma.customer_phone || '+123 456 7890'}</span>
            </div>
            <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-24">Address:</span>
              <span className="text-gray-900 dark:text-white">{proforma.customer_address || '123 Main St, Colombo'}</span>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-Birr from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 p-4 md:p-6 rounded-2xl border border-green-100 dark:border-green-800/30 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-2 mr-3 rounded-lg bg-gradient-to-Birr from-green-500 to-emerald-600 text-white shadow-lg">
              <Car className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Vehicle Information</h3>
          </div>
          <div className="p-4 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
            <p className="text-lg font-medium text-gray-900 dark:text-white">{proforma.vehicle || 'Toyota Corolla - ABC-123'}</p>
          </div>
        </div>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-Birr from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-4 rounded-xl border border-blue-100 dark:border-blue-800/30 shadow-sm">
          <div className="flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Date</span>
          </div>
          <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
            {new Date(proforma.proforma_date).toLocaleDateString()}
          </p>
        </div>
        
        <div className="bg-gradient-to-Birr from-yellow-50 to-amber-50 dark:from-yellow-900/30 dark:to-amber-900/30 p-4 rounded-xl border border-yellow-100 dark:border-yellow-800/30 shadow-sm">
          <div className="flex items-center">
            <Clock className="w-5 h-5 mr-2 text-yellow-600 dark:text-yellow-400" />
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</span>
          </div>
          <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
            {proforma.status}
          </p>
        </div>
        
        <div className="bg-gradient-to-Birr from-purple-50 to-violet-50 dark:from-purple-900/30 dark:to-violet-900/30 p-4 rounded-xl border border-purple-100 dark:border-purple-800/30 shadow-sm">
          <div className="flex items-center">
            <DollarSign className="w-5 h-5 mr-2 text-purple-600 dark:text-purple-400" />
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Subtotal</span>
          </div>
          <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
            Birr {proforma.subtotal.toLocaleString()}
          </p>
        </div>
        
        <div className="bg-gradient-to-Birr from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-green-900/30 p-4 rounded-xl border border-green-100 dark:border-green-800/30 shadow-sm">
          <div className="flex items-center">
            <DollarSign className="w-5 h-5 mr-2 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Total</span>
          </div>
          <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
            Birr {proforma.total.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="p-2 mr-3 rounded-lg bg-gradient-to-Birr from-orange-500 to-amber-600 text-white shadow-lg">
            <Package className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Items</h3>
        </div>
        
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 overflow-hidden">
          <table className="min-w-full divide-y divide-white/20 dark:divide-white/10">
            <thead className="bg-white/50 dark:bg-gray-800/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Size</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Qty</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Unit Price</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
              </tr>
            </thead>
            <tbody>
              {proforma.items.map((item, i) => (
                <tr key={i} className="hover:bg-white/20 dark:hover:bg-gray-800/20 transition-colors">
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{item.description}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{item.size || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{item.quantity}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">Birr {item.unit_price.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">
                    Birr {(item.quantity * item.unit_price).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Final Total */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 p-6 rounded-2xl border-t-4 border-indigo-500 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Amount</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">Birr {proforma.total.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">VAT Amount</p>
            <p className="text-xl font-semibold text-gray-900 dark:text-white">Birr {proforma.vat_amount.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Close Button */}
      <div className="flex justify-end mt-8">
        <button
          onClick={onClose}
          className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          Close
        </button>
      </div>
    </div>
  );
};

// === Reusable Components ===
const StatCard: React.FC<{ 
  label: string; 
  value: number | string; 
  icon: React.ReactNode; 
  color: string;
  trend?: string;
}> = ({ label, value, icon, color, trend }) => (
  <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-all duration-300 hover:shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</h3>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        {trend && (
          <p className={`text-xs mt-1 ${
            trend.startsWith('+') ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {trend} from last month
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl bg-gradient-to-Birr from-${color}-100 to-${color}-200 dark:from-${color}-900/30 dark:to-${color}-800/30 backdrop-blur-sm`}>
        {icon}
      </div>
    </div>
  </div>
);

const ChartCard: React.FC<{ 
  title: string; 
  icon: React.ReactNode; 
  children: React.ReactNode 
}> = ({ title, icon, children }) => (
  <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
    <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">{icon} {title}</h3>
    {children}
  </div>
);

export default ProformaList;