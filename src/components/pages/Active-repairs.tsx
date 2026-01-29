import { useEffect, useState } from "react";
import { AlertCircle, Wrench, User, Clock, Package, BarChart3, PieChart, TrendingUp, CheckCircle, XCircle, Clock as ClockIcon, Mail, Phone, Calendar, MapPin, UserCheck, FileText, Activity, DollarSign } from 'lucide-react';
import { Badge } from "../ui/badge";
import Modal from '../ui/Modal';

// === 1. Define Types ===
interface OrderedPart {
  id: number;
  item_id: string;
  name: string;
  category: string;
  sku: string;
  price: number;
  quantity: number;
  status: string;
  ordered_at: string;
}

interface Ticket {
  id: number;
  ticket_number: string;
  customer_name: string;
  vehicle_info: string;
  license_plate: string;
  title: string;
  mechanic_assign: string | null;
  outsource_mechanic: string | null;
  inspector_assign: string | null;
  description: string;
  priority: string;
  type: string;
  urgency_level: string;
  status: string;
  estimated_completion_date: string | null;
  created_at: string;
  updated_at: string;
  email: string | null;
  phone: string | null;
  ordered_parts: OrderedPart[];
}

// === 2. Modern Chart Components ===
const ModernDonutChart = ({ data }: { data: { label: string; value: number; color: string }[] }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = 40;
  const innerRadius = 25;
  let cumulative = 0;

  return (
    <div className="relative">
      <svg width="120" height="120" viewBox="0 0 120 120" className="mx-auto">
        {data.map((item, index) => {
          const startAngle = (cumulative / total) * 360;
          const angle = (item.value / total) * 360;
          cumulative += item.value;

          const startAngleRad = (startAngle - 90) * Math.PI / 180;
          const endAngleRad = (startAngle + angle - 90) * Math.PI / 180;

          const x1 = 60 + radius * Math.cos(startAngleRad);
          const y1 = 60 + radius * Math.sin(startAngleRad);
          const x2 = 60 + radius * Math.cos(endAngleRad);
          const y2 = 60 + radius * Math.sin(endAngleRad);

          const x3 = 60 + innerRadius * Math.cos(endAngleRad);
          const y3 = 60 + innerRadius * Math.sin(endAngleRad);
          const x4 = 60 + innerRadius * Math.cos(startAngleRad);
          const y4 = 60 + innerRadius * Math.sin(startAngleRad);

          const largeArc = angle > 180 ? 1 : 0;

          return (
            <g key={index}>
              <path
                d={`M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`}
                fill={item.color}
                className="transition-all duration-500 hover:opacity-80 cursor-pointer"
              />
            </g>
          );
        })}
        <text x="60" y="65" textAnchor="middle" className="text-lg font-bold fill-current text-gray-800 dark:text-white">
          {total}
        </text>
      </svg>
      <div className="mt-4 space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
              <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
            </div>
            <span className="font-medium text-gray-900 dark:text-white">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ModernBarChart = ({ data }: { data: { label: string; value: number; color: string }[] }) => {
  const maxValue = Math.max(...data.map(d => d.value), 1);
  const chartHeight = 120;

  return (
    <div className="relative">
      <div className="flex items-end justify-center space-x-4" style={{ height: `${chartHeight}px` }}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * chartHeight;
          return (
            <div key={index} className="flex flex-col items-center">
              <div className="relative group">
                <div
                  className="w-10 rounded-t-lg transition-all duration-500 hover:opacity-90"
                  style={{
                    height: `${barHeight}px`,
                    background: `linear-gradient(to top, ${item.color}, ${item.color}88)`,
                    boxShadow: `0 4px 12px ${item.color}40`
                  }}
                ></div>
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 dark:bg-gray-700 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.value}
                </div>
              </div>
              <span className="mt-2 text-xs text-gray-600 dark:text-gray-400 text-center max-w-[60px] truncate">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ModernLineChart = ({ data }: { data: { date: string; count: number }[] }) => {
  const max = Math.max(...data.map(d => d.count), 1);
  const padding = 20;
  const width = 300;
  const height = 120;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const points = data.map((d, i) => ({
    x: padding + (i / (data.length - 1 || 1)) * chartWidth,
    y: padding + chartHeight - (d.count / max) * chartHeight
  }));

  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x},${p.y}`).join(' ');
  const areaPath = `${pathData} L ${points[points.length - 1].x},${height - padding} L ${points[0].x},${height - padding} Z`;

  return (
    <div className="relative">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="mx-auto">
        <defs>
          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#areaGradient)" />
        <path d={pathData} stroke="#6366f1" strokeWidth="3" fill="none" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="#6366f1" className="transition-all duration-300 hover:r-6" />
        ))}
      </svg>
      <div className="flex justify-between mt-2 px-2">
        {data.map((d, i) => (
          <span key={i} className="text-xs text-gray-600 dark:text-gray-400">
            {new Date(d.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
          </span>
        ))}
      </div>
    </div>
  );
};

// === 3. Main Component ===
const ActiveRepairs = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [colorMode, setColorMode] = useState<'light' | 'dark'>('light');

  // Detect system preference
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setColorMode('dark');
    }
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => setColorMode(e.matches ? 'dark' : 'light');
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Toggle theme
  const toggleColorMode = () => {
    setColorMode(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Fetch tickets
  useEffect(() => {
    const fetchActiveRepairs = async () => {
      try {
        setLoading(true);
        const response = await fetch("https://ipamanager.bymsystem.com/api/active-repairs/in-progress");
        if (!response.ok) throw new Error("Failed to fetch data");
        const data: Ticket[] = await response.json();
        setTickets(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveRepairs();
  }, []);

  // Format date
  const formatDate = (isoString: string | null) => {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Status badge color
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "in progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
      case "inspection":
      case "ready for inspection":
      case "successful inspection":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300";
      case "inspection failed":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
      case "awaiting bill":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300";
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "in progress":
        return <ClockIcon className="w-4 h-4" />;
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "inspection failed":
        return <XCircle className="w-4 h-4" />;
      default:
        return <ClockIcon className="w-4 h-4" />;
    }
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "text-red-600 dark:text-red-400";
      case "medium":
        return "text-yellow-600 dark:text-yellow-400";
      case "low":
        return "text-green-600 dark:text-green-400";
      default:
        return "text-gray-600 dark:text-gray-400";
    }
  };

  // Charts Data
  const statusCounts = tickets.reduce<Record<string, number>>((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});

  const mechanicCounts = tickets
    .map(t => t.mechanic_assign || 'Unassigned')
    .reduce<Record<string, number>>((acc, name) => {
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {});

  const dailyCounts = tickets
    .map(t => new Date(t.created_at).toDateString())
    .reduce<Record<string, number>>((acc, date) => {
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

  const dailyChartData = Object.entries(dailyCounts)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Open modal
  const openTicketDetail = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
  };

  if (loading)
    return (
      <div className={`flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 ${colorMode}`}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-lg text-slate-700 dark:text-slate-300">Loading active repairs...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className={`p-6 text-center bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 min-h-screen ${colorMode}`}>
        <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">Error Loading Repairs</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-2">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          Retry
        </button>
      </div>
    );

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 text-slate-900 dark:text-slate-100 transition-colors duration-200 ${colorMode}`}>
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="w-full px-4 md:px-6 lg:px-8 py-8 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 md:mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 flex items-center">
              <Wrench className="w-8 h-8 mr-3 text-indigo-600 dark:text-indigo-400" />
              Active Repairs
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              {tickets.length} ongoing service jobs
            </p>
          </div>
          <button
            onClick={toggleColorMode}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-all duration-300 shadow-sm hover:shadow-md"
          >
            {colorMode === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Total Repairs</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{tickets.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30">
                <Wrench className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">In Progress</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{statusCounts['in progress'] || 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-br from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30">
                <ClockIcon className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Completed</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{statusCounts['completed'] || 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Mechanics</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{Object.keys(mechanicCounts).length}</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30">
                <User className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-900 dark:text-slate-100">
              <PieChart className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" />
              Status Distribution
            </h3>
            <ModernDonutChart
              data={Object.entries(statusCounts).map(([status, count]) => ({
                label: status,
                value: count,
                color: {
                  'in progress': '#3B82F6',
                  'inspection': '#8B5CF6',
                  'awaiting bill': '#F59E0B',
                  'completed': '#10B981',
                  'inspection failed': '#EF4444'
                }[status.toLowerCase()] || '#6B7280'
              }))}
            />
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-900 dark:text-slate-100">
              <BarChart3 className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" />
              By Mechanic
            </h3>
            <ModernBarChart
              data={Object.entries(mechanicCounts).map(([name, count]) => ({
                label: name.length > 8 ? name.substring(0, 8) + '...' : name,
                value: count,
                color: '#6366f1'
              }))}
            />
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 p-4 md:p-6 transition-colors">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-900 dark:text-slate-100">
              <TrendingUp className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" />
              Daily Trend
            </h3>
            <ModernLineChart data={dailyChartData} />
          </div>
        </div>

        {/* Tickets List */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/30 dark:border-white/10 overflow-hidden mb-6 md:mb-8 transition-colors">
          <div className="px-4 md:px-6 py-4 border-b border-white/20 dark:border-white/10">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Repair Tickets</h2>
          </div>

          {tickets.length === 0 ? (
            <div className="p-12 text-center">
              <AlertCircle className="w-16 h-16 text-slate-400 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100">No active repairs</h3>
              <p className="text-slate-600 dark:text-slate-400">All vehicles are ready or completed.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/20 dark:divide-white/10">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => openTicketDetail(ticket)}
                  className="p-4 md:p-6 hover:bg-white/30 dark:hover:bg-slate-700/50 transition-colors cursor-pointer"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex items-start space-x-4">
                      <div className={`p-3 rounded-lg ${ticket.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30' : ticket.status === 'in progress' ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-purple-100 dark:bg-purple-900/30'}`}>
                        {getStatusIcon(ticket.status)}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1">
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                            #{ticket.ticket_number}
                          </h3>
                          <Badge variant="default" className={getStatusColor(ticket.status)}>
                            {ticket.status}
                          </Badge>
                        </div>
                        <p className="text-slate-900 dark:text-slate-100 font-medium mb-2">{ticket.title}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                          <div className="flex items-center">
                            <User className="w-4 h-4 mr-1" />
                            {ticket.customer_name}
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {ticket.vehicle_info}
                          </div>
                          <div className="flex items-center">
                            <Package className="w-4 h-4 mr-1" />
                            {ticket.ordered_parts.length} parts
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                        {ticket.mechanic_assign || 'Unassigned'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>Last updated: {new Date().toLocaleString("en-US")}</p>
        </footer>
      </div>

      {/* Enhanced Detail Modal */}
      {isModalOpen && selectedTicket && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          size="xl"
          className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Modal Header */}
          <div className="relative">
            {/* Animated background pattern */}
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+CiAgPGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0iY3VycmVudENvbG9yIi8+Cjwvc3ZnPg==')] bg-repeat"></div>
              </div>
            </div>

            <div className="relative z-10 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold flex items-center">
                    <div className="p-3 mr-4 rounded-xl bg-white/20 backdrop-blur-sm">
                      <Wrench className="w-8 h-8" />
                    </div>
                    <div>
                      <div className="text-lg font-normal text-indigo-200">Repair Ticket</div>
                      <div className="text-2xl">#{selectedTicket.ticket_number}</div>
                    </div>
                  </h2>
                  <p className="text-indigo-100 mt-2 ml-16">{selectedTicket.title}</p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-3 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-300 hover:rotate-90"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>

          {/* Modal Content */}
          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {/* Status and Priority Pills */}
            <div className="flex flex-wrap gap-3 mb-8">
              <div className="flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border border-blue-100 dark:border-blue-800/30 shadow-sm">
                {getStatusIcon(selectedTicket.status)}
                <Badge variant="default" className={getStatusColor(selectedTicket.status)}>
                  {selectedTicket.status}
                </Badge>
              </div>
              <div className="flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/30 dark:to-orange-900/30 border border-amber-100 dark:border-amber-800/30 shadow-sm">
                <span className="text-sm font-medium mr-2">Priority:</span>
                <span className={`font-bold ${getPriorityColor(selectedTicket.priority)}`}>
                  {selectedTicket.priority}
                </span>
              </div>
              <div className="flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 border border-emerald-100 dark:border-emerald-800/30 shadow-sm">
                <span className="text-sm font-medium mr-2">Type:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {selectedTicket.type}
                </span>
              </div>
              <div className="flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/30 dark:to-purple-900/30 border border-violet-100 dark:border-violet-800/30 shadow-sm">
                <span className="text-sm font-medium mr-2">Urgency:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {selectedTicket.urgency_level}
                </span>
              </div>
            </div>

            {/* Customer and Vehicle Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 border border-blue-100 dark:border-blue-800/30 shadow-lg hover:shadow-xl transition-all duration-300">
                {/* Decorative elements */}
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-blue-200/20 dark:bg-blue-800/20"></div>
                <div className="absolute -left-6 -bottom-6 w-16 h-16 rounded-full bg-blue-200/20 dark:bg-blue-800/20"></div>

                <div className="relative z-10 p-6">
                  <div className="flex items-center mb-4">
                    <div className="p-3 mr-3 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                      <User className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Customer Information</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">Name:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{selectedTicket.customer_name}</span>
                    </div>
                    {selectedTicket.email && (
                      <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                        <Mail className="w-5 h-5 mr-3 text-blue-500" />
                        <span className="text-sm text-slate-600 dark:text-slate-400">{selectedTicket.email}</span>
                      </div>
                    )}
                    {selectedTicket.phone && (
                      <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                        <Phone className="w-5 h-5 mr-3 text-blue-500" />
                        <span className="text-sm text-slate-600 dark:text-slate-400">{selectedTicket.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-slate-800 dark:to-slate-700 border border-green-100 dark:border-green-800/30 shadow-lg hover:shadow-xl transition-all duration-300">
                {/* Decorative elements */}
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-green-200/20 dark:bg-green-800/20"></div>
                <div className="absolute -left-6 -bottom-6 w-16 h-16 rounded-full bg-green-200/20 dark:bg-green-800/20"></div>

                <div className="relative z-10 p-6">
                  <div className="flex items-center mb-4">
                    <div className="p-3 mr-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Vehicle Information</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">Vehicle:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{selectedTicket.vehicle_info}</span>
                    </div>
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">License:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{selectedTicket.license_plate}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Assignment and Timeline Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-700 border border-purple-100 dark:border-purple-800/30 shadow-lg hover:shadow-xl transition-all duration-300">
                {/* Decorative elements */}
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-purple-200/20 dark:bg-purple-800/20"></div>
                <div className="absolute -left-6 -bottom-6 w-16 h-16 rounded-full bg-purple-200/20 dark:bg-purple-800/20"></div>

                <div className="relative z-10 p-6">
                  <div className="flex items-center mb-4">
                    <div className="p-3 mr-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-lg">
                      <UserCheck className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Assignment Details</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">Mechanic:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {selectedTicket.mechanic_assign || selectedTicket.outsource_mechanic || 'Unassigned'}
                      </span>
                    </div>
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">Inspector:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {selectedTicket.inspector_assign || 'Unassigned'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 dark:from-slate-800 dark:to-slate-700 border border-orange-100 dark:border-orange-800/30 shadow-lg hover:shadow-xl transition-all duration-300">
                {/* Decorative elements */}
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-orange-200/20 dark:bg-orange-800/20"></div>
                <div className="absolute -left-6 -bottom-6 w-16 h-16 rounded-full bg-orange-200/20 dark:bg-orange-800/20"></div>

                <div className="relative z-10 p-6">
                  <div className="flex items-center mb-4">
                    <div className="p-3 mr-3 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-lg">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Timeline</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">Created:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {formatDate(selectedTicket.created_at)}
                      </span>
                    </div>
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">Est. Completion:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {formatDate(selectedTicket.estimated_completion_date)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description Card */}
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-800 dark:to-slate-700 border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all duration-300 mb-8">
              {/* Decorative elements */}
              <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-slate-200/20 dark:bg-slate-800/20"></div>
              <div className="absolute -left-6 -bottom-6 w-16 h-16 rounded-full bg-slate-200/20 dark:bg-slate-800/20"></div>

              <div className="relative z-10 p-6">
                <div className="flex items-center mb-4">
                  <div className="p-3 mr-3 rounded-xl bg-gradient-to-br from-slate-600 to-gray-700 text-white shadow-lg">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Description</h3>
                </div>
                <div className="p-4 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedTicket.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Parts List Card */}
            {selectedTicket.ordered_parts.length > 0 && (
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-slate-800 dark:to-slate-700 border border-cyan-100 dark:border-cyan-800/30 shadow-lg hover:shadow-xl transition-all duration-300 mb-8">
                {/* Decorative elements */}
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-cyan-200/20 dark:bg-cyan-800/20"></div>
                <div className="absolute -left-6 -bottom-6 w-16 h-16 rounded-full bg-cyan-200/20 dark:bg-cyan-800/20"></div>

                <div className="relative z-10 p-6">
                  <div className="flex items-center mb-4">
                    <div className="p-3 mr-3 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg">
                      <Package className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                      Parts Used ({selectedTicket.ordered_parts.length})
                    </h3>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-cyan-100 dark:border-cyan-800/30 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                    <table className="min-w-full divide-y divide-cyan-100 dark:divide-cyan-800/30">
                      <thead className="bg-cyan-50/50 dark:bg-cyan-900/20">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Part Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Category</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Quantity</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Price</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cyan-100 dark:divide-cyan-800/30">
                        {selectedTicket.ordered_parts.map((part) => (
                          <tr key={part.id} className="hover:bg-cyan-50/30 dark:hover:bg-cyan-900/20 transition-colors">
                            <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100">{part.name}</td>
                            <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{part.category}</td>
                            <td className="px-4 py-3 text-sm text-slate-900 dark:text-slate-100">{part.quantity}</td>
                            <td className="px-4 py-3 text-sm text-slate-900 dark:text-slate-100">${part.price.toFixed(2)}</td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                                {part.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Total cost */}
                  <div className="mt-4 flex justify-end">
                    <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-100 dark:border-emerald-800/30">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 mr-2 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Cost:</span>
                        <span className="ml-2 font-bold text-lg text-slate-900 dark:text-slate-100">
                          ${selectedTicket.ordered_parts.reduce((sum, part) => sum + (part.price * part.quantity), 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Activity Timeline */}
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 dark:from-slate-800 dark:to-slate-700 border border-violet-100 dark:border-violet-800/30 shadow-lg hover:shadow-xl transition-all duration-300 mb-8">
              {/* Decorative elements */}
              <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-violet-200/20 dark:bg-violet-800/20"></div>
              <div className="absolute -left-6 -bottom-6 w-16 h-16 rounded-full bg-violet-200/20 dark:bg-violet-800/20"></div>

              <div className="relative z-10 p-6">
                <div className="flex items-center mb-4">
                  <div className="p-3 mr-3 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg">
                    <Activity className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Activity Timeline</h3>
                </div>

                <div className="space-y-4">
                  <div className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className="w-3 h-3 rounded-full bg-violet-500"></div>
                      <div className="w-0.5 h-full bg-violet-200 dark:bg-violet-800"></div>
                    </div>
                    <div className="pb-4">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Ticket Created</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(selectedTicket.created_at)}</p>
                    </div>
                  </div>

                  <div className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <div className="w-0.5 h-full bg-blue-200 dark:bg-blue-800"></div>
                    </div>
                    <div className="pb-4">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Mechanic Assigned</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {selectedTicket.mechanic_assign || selectedTicket.outsource_mechanic || 'Unassigned'}
                      </p>
                    </div>
                  </div>

                  <div className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Current Status</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{selectedTicket.status}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end pt-6 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 flex items-center"
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                Close Details
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ActiveRepairs;