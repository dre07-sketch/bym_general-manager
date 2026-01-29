// GET ALL CUSTOMERS (Individual + Company) WITH COUNTS
// =============================
import { useState, useEffect } from "react";
import {
  Users,
  Building,
  Car,
  Calendar,
  DollarSign,
  AlertTriangle,
  Wrench,
  BarChart3,
} from "lucide-react";
import Badge from "../ui/badge";
import Modal from '../ui/Modal';

// Import the components we want to navigate to
import AddCustomerModal from '../popup/AddCustomerModal';
import AppointmentScheduler from '../pages/AppointmentScheduler';
import PlateSearch from '../pages/PlateSearch';
import Reports from '../pages/Reports';

// === TypeScript Interfaces ===
interface Part {
  id: number;
  name: string;
  quantity: number;
  status: string;
}

interface Ticket {
  id: number;
  ticket_number: string;
  status: string;
  title: string;
  customer_name: string;
  vehicle_info: string;
  mechanic_assign?: string;
  outsource_mechanic?: { name: string };
  priority?: string;
  estimated_completion_date?: string;
  ordered_parts: Part[];
  created_at: string;
  type: string;
  license_plate: string;
  description: string;
  inspector_assign?: string;
}

interface Activity {
  id: number;
  type: 'service' | 'appointment' | 'billing' | 'general';
  message: string;
  time: string;
  status: string;
}

const Dashboard = () => {
  const [individualCount, setIndividualCount] = useState(0);
  const [companyCount, setCompanyCount] = useState(0);
  const [vehiclesInServiceCount, setVehiclesInServiceCount] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [growthLabel, setGrowthLabel] = useState("...");
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [activeTickets, setActiveTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [colorMode, setColorMode] = useState('light');

  // State for navigation components
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [showAppointmentScheduler, setShowAppointmentScheduler] = useState(false);
  const [showPlateSearch, setShowPlateSearch] = useState(false);
  const [showReports, setShowReports] = useState(false);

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

  // Fetch all dashboard data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          customerRes,
          statsRes,
          vehiclesInServiceRes,
          revenueRes,
          activityRes,
          ticketsRes
        ] = await Promise.all([
          fetch("https://ipamanager.bymsystem.com/api/customers/fetch"),
          fetch("https://ipamanager.bymsystem.com/api/customers/stats/monthly"),
          fetch("https://ipamanager.bymsystem.com/api/customers/vehicles/in-service/count"),
          fetch("https://ipamanager.bymsystem.com/api/billing/revenue/monthly"),
          fetch("https://ipamanager.bymsystem.com/api/activity/recent"),
          fetch("https://ipamanager.bymsystem.com/api/active-repairs/in-progress")
        ]);

        if (!customerRes.ok) throw new Error('Failed to fetch customers');
        if (!statsRes.ok) throw new Error('Failed to fetch stats');
        if (!vehiclesInServiceRes.ok) throw new Error('Failed to fetch vehicles in service');
        if (!revenueRes.ok) throw new Error('Failed to fetch revenue');
        if (!activityRes.ok) throw new Error('Failed to fetch activity');
        if (!ticketsRes.ok) throw new Error('Failed to fetch active tickets');

        const customerData = await customerRes.json();
        const statsData = await statsRes.json();
        const vehiclesInServiceData = await vehiclesInServiceRes.json();
        const revenueData = await revenueRes.json();
        const activityData = await activityRes.json();
        const ticketsData = await ticketsRes.json();

        setIndividualCount(customerData.individualCount || 0);
        setCompanyCount(customerData.companyCount || 0);
        setVehiclesInServiceCount(vehiclesInServiceData.count || 0);
        setMonthlyRevenue(revenueData.monthlyRevenue || 0);
        setGrowthLabel(statsData.changeLabel);
        setRecentActivity(activityData);
        setActiveTickets(ticketsData);

      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
        setGrowthLabel("Error loading stats");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const stats = [
    {
      label: "Individual Customers",
      value: loading ? "..." : individualCount.toLocaleString(),
      icon: Users,
      color: "blue",
      change: growthLabel,
    },
    {
      label: "Company Customers",
      value: loading ? "..." : companyCount.toLocaleString(),
      icon: Building,
      color: "indigo",
      change: "+8%",
    },
    {
      label: "Vehicles in Service",
      value: loading ? "..." : vehiclesInServiceCount.toLocaleString(),
      icon: Car,
      color: "orange",
      change: "+5%",
    },
    {
      label: "Monthly Revenue",
      value: loading ? "..." : `Br ${monthlyRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "purple",
      change: "+15%",
    },
  ];

  // Format date
  const formatDate = (isoString: string | undefined) => {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Priority indicator
  const getPriorityIndicator = (priority: string | undefined) => {
    switch (priority?.toLowerCase()) {
      case "high":
      case "urgent":
        return "🔥";
      case "medium":
        return "⚠️";
      default:
        return "ℹ️";
    }
  };

  // Open ticket detail modal
  const openTicketDetail = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
  };

  if (loading)
    return (
      <div className={`flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-950 ${colorMode}`}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading dashboard...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className={`p-6 text-center bg-red-50 dark:bg-red-950/20 min-h-screen ${colorMode}`}>
        <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">Error Loading Dashboard</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
        >
          Retry
        </button>
      </div>
    );

  return (
    <div className="min-h-screen p-6 transition-colors duration-300 bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        <div className="absolute top-1/4 left-1/4 w-40 h-40 bg-blue-300 rounded-full mix-blend-multiply filter blur-2xl opacity-10 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-60 h-60 bg-green-300 rounded-full mix-blend-multiply filter blur-2xl opacity-10 animate-pulse animation-delay-1000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
            Dashboard
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Welcome back! Here's what's happening at your garage today.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-500 dark:text-gray-400">Today</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <button
            onClick={toggleColorMode}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-800 rounded-lg text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-700 transition"
          >
            {colorMode === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/90 to-white/50 dark:from-gray-900/90 dark:to-gray-900/50 backdrop-blur-2xl border border-white/60 dark:border-white/15 shadow-2xl shadow-gray-200/40 dark:shadow-black/30 transition-all duration-500 hover:shadow-3xl hover:shadow-gray-300/50 dark:hover:shadow-black/40 hover:-translate-y-1"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-transparent to-white/30 dark:to-white/10 rounded-bl-full"></div>
              <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+CiAgPGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0iY3VycmVudENvbG9yIi8+Cjwvc3ZnPg==')] bg-repeat"></div>
              </div>
              <div className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-${stat.color}-500/10 to-${stat.color}-300/10 blur-xl`}></div>
              <div className="relative z-10 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white transition-transform duration-300 group-hover:scale-105">
                      {stat.value}
                    </p>
                    <p
                      className={`mt-2 text-sm font-medium ${stat.change.startsWith("+")
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                        }`}
                    >
                      {stat.change} from last month
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-2xl bg-gradient-to-br from-${stat.color}-100/90 to-${stat.color}-200/70 dark:from-${stat.color}-900/60 dark:to-${stat.color}-800/40 backdrop-blur-sm shadow-xl shadow-${stat.color}-200/40 dark:shadow-${stat.color}-900/30 transition-all duration-300 group-hover:rotate-6 group-hover:shadow-2xl group-hover:scale-110`}
                  >
                    <Icon
                      className={`w-8 h-8 text-${stat.color}-600 dark:text-${stat.color}-400`}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Active Service Tickets */}
        <div className="bg-gradient-to-br from-white/90 to-white/50 dark:from-gray-900/90 dark:to-gray-900/50 backdrop-blur-2xl rounded-3xl border border-white/60 dark:border-white/15 shadow-2xl shadow-gray-200/40 dark:shadow-black/30 p-6 transition-all duration-300 hover:shadow-3xl hover:shadow-gray-300/50 dark:hover:shadow-black/40">
          <div className="flex items-center mb-6">
            <div className="p-2 mr-3 rounded-2xl bg-gradient-to-br from-orange-100/90 to-orange-200/70 dark:from-orange-900/60 dark:to-orange-800/40 backdrop-blur-sm shadow-xl">
              <Wrench className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Active Service Tickets ({activeTickets.length})
            </h3>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {activeTickets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="p-4 mb-4 rounded-full bg-gray-100/60 dark:bg-gray-800/60 backdrop-blur-sm">
                  <Wrench className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 dark:text-gray-400">
                  No active service tickets
                </p>
              </div>
            ) : (
              activeTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => openTicketDetail(ticket)}
                  className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/80 to-white/40 dark:from-gray-800/80 dark:to-gray-800/40 backdrop-blur-md border border-white/40 dark:border-white/15 transition-all duration-300 hover:from-white/90 hover:to-white/50 dark:hover:from-gray-800/90 dark:hover:to-gray-800/50 hover:border-white/60 dark:hover:border-white/20 hover:shadow-xl cursor-pointer"
                >
                  <div className={`absolute top-0 left-0 w-1 h-full ${ticket.status === "in progress" ? "bg-indigo-500" :
                    ticket.status === "inspection" || ticket.status === "ready for inspection" ? "bg-purple-500" :
                      ticket.status === "awaiting bill" ? "bg-yellow-500" : "bg-blue-500"
                    }`}></div>

                  <div className="absolute inset-0 opacity-3">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CiAgPHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0ibm9uZSIvPgogIDxwYXRoIGQ9Ik0xMCAxMEgyME0yMCAyMEgzME0xMCAzMEgyMCIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMiIgb3BhY2l0eT0iMC4yIi8+Cjwvc3ZnPg==')] bg-repeat"></div>
                  </div>

                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/20 to-transparent blur-xl"></div>

                  <div className="p-4 pl-6">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-gray-900 dark:text-white flex items-center">
                        <span className="mr-2">🔧</span> #{ticket.ticket_number}
                      </h4>
                      <Badge
                        variant={
                          ticket.status === "in progress"
                            ? "default"
                            : ticket.status === "inspection" || ticket.status === "ready for inspection"
                              ? "info"
                              : ticket.status === "awaiting bill"
                                ? "warning"
                                : "success"
                        }
                      >
                        {ticket.status.replace(/-/g, " ").toUpperCase()}
                      </Badge>
                    </div>

                    <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                      <div className="flex items-center">
                        <span className="mr-2 font-medium">Title:</span>
                        <span className="text-gray-900 dark:text-white">{ticket.title}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="mr-2 font-medium">Customer:</span>
                        <span className="text-gray-900 dark:text-white">{ticket.customer_name}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="mr-2 font-medium">Vehicle:</span>
                        <span className="text-gray-900 dark:text-white">{ticket.vehicle_info}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="mr-2 font-medium">Mechanic:</span>
                        <span className="text-gray-900 dark:text-white">
                          {ticket.mechanic_assign || ticket.outsource_mechanic?.name || '—'}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <span className="mr-2 font-medium">Priority:</span>
                        <span className="text-gray-900 dark:text-white flex items-center">
                          {getPriorityIndicator(ticket.priority)} {ticket.priority}
                        </span>
                      </div>
                      {ticket.estimated_completion_date && (
                        <div className="flex items-center">
                          <span className="mr-2 font-medium">ETA:</span>
                          <span className="text-gray-900 dark:text-white">
                            {formatDate(ticket.estimated_completion_date)}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <span className="mr-2 font-medium">Parts:</span>
                        <span className="text-gray-900 dark:text-white">{ticket.ordered_parts.length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gradient-to-br from-white/90 to-white/50 dark:from-gray-900/90 dark:to-gray-900/50 backdrop-blur-2xl rounded-3xl border border-white/60 dark:border-white/15 shadow-2xl shadow-gray-200/40 dark:shadow-black/30 p-6 transition-all duration-300 hover:shadow-3xl hover:shadow-gray-300/50 dark:hover:shadow-black/40">
          <div className="flex items-center mb-6">
            <div className="p-2 mr-3 rounded-2xl bg-gradient-to-br from-blue-100/90 to-blue-200/70 dark:from-blue-900/60 dark:to-blue-800/40 backdrop-blur-sm shadow-xl">
              <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Recent Activity
            </h3>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/80 to-white/40 dark:from-gray-800/80 dark:to-gray-800/40 backdrop-blur-md border border-white/40 dark:border-white/15 transition-all duration-300 hover:from-white/90 hover:to-white/50 dark:hover:from-gray-800/90 dark:hover:to-gray-800/50 hover:border-white/60 dark:hover:border-white/20 hover:shadow-xl"
                >
                  <div className="absolute inset-0 opacity-3">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CiAgPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0iY3VycmVudENvbG9yIi8+Cjwvc3ZnPg==')] bg-repeat"></div>
                  </div>

                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/20 to-transparent blur-xl"></div>

                  <div className="flex items-start p-4">
                    <div
                      className={`p-3 rounded-2xl backdrop-blur-sm shadow-sm mr-4 transition-all duration-300 group-hover:scale-110 ${activity.type === "service"
                        ? "bg-gradient-to-br from-green-100/90 to-green-200/70 dark:from-green-900/60 dark:to-green-800/40"
                        : activity.type === "appointment"
                          ? "bg-gradient-to-br from-blue-100/90 to-blue-200/70 dark:from-blue-900/60 dark:to-blue-800/40"
                          : activity.type === "billing"
                            ? "bg-gradient-to-br from-purple-100/90 to-purple-200/70 dark:from-purple-900/60 dark:to-purple-800/40"
                            : "bg-gradient-to-br from-gray-100/90 to-gray-200/70 dark:from-gray-900/60 dark:to-gray-800/40"
                        }`}
                    >
                      {activity.type === "service" && (
                        <Wrench className="w-5 h-5 text-green-600 dark:text-green-400" />
                      )}
                      {activity.type === "appointment" && (
                        <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      )}
                      {activity.type === "billing" && (
                        <DollarSign className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {activity.time}
                      </p>
                    </div>

                    <Badge
                      variant={
                        activity.status === "completed" || activity.status === "paid"
                          ? "success"
                          : activity.status === "scheduled" || activity.status === "pending"
                            ? "warning"
                            : activity.status === "converted"
                              ? "info"
                              : "default"
                      }
                    >
                      {activity.status}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="p-4 mb-4 rounded-full bg-gray-100/60 dark:bg-gray-800/60 backdrop-blur-sm">
                  <Calendar className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 dark:text-gray-400">
                  {loading ? "Loading activity..." : "No recent activity."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="relative z-10 bg-gradient-to-br from-white/90 to-white/50 dark:from-gray-900/90 dark:to-gray-900/50 backdrop-blur-2xl rounded-3xl border border-white/60 dark:border-white/15 shadow-2xl shadow-gray-200/40 dark:shadow-black/30 p-6 transition-all duration-300 hover:shadow-3xl hover:shadow-gray-300/50 dark:hover:shadow-black/40">
        <div className="flex items-center mb-6">
          <div className="p-2 mr-3 rounded-2xl bg-gradient-to-br from-purple-100/90 to-purple-200/70 dark:from-purple-900/60 dark:to-purple-800/40 backdrop-blur-sm shadow-xl">
            <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Quick Actions
          </h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => setShowAddCustomerModal(true)}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/80 to-white/40 dark:from-gray-800/80 dark:to-gray-800/40 backdrop-blur-md border border-white/40 dark:border-white/15 p-6 text-center transition-all duration-300 hover:from-white/90 hover:to-white/50 dark:hover:from-gray-800/90 dark:hover:to-gray-800/50 hover:border-white/60 dark:hover:border-white/20 hover:shadow-xl hover:-translate-y-1"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/15 to-purple-500/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+CiAgPHBhdGggZD0iTTAgMGg2MHY2MEgweiIgZmlsbD0ibm9uZSIvPgogIDxwYXRoIGQ9Ik0zMCAxNUw0NSAzMEwzMCA0NUwxNSAzMFoiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjIiIG9wYWNpdHk9IjAuMiIvPgo8L3N2Zz4=')] bg-repeat"></div>
            </div>

            <div className="relative z-10 p-4 mb-3 mx-auto rounded-2xl bg-gradient-to-br from-blue-100/90 to-blue-200/70 dark:from-blue-900/60 dark:to-blue-800/40 backdrop-blur-sm transition-all duration-300 group-hover:rotate-6 group-hover:shadow-xl group-hover:scale-110">
              <Users className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto" />
            </div>
            <p className="relative z-10 text-sm font-medium text-gray-900 dark:text-white">
              Add Customer
            </p>
          </button>

          <button
            onClick={() => setShowAppointmentScheduler(true)}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/80 to-white/40 dark:from-gray-800/80 dark:to-gray-800/40 backdrop-blur-md border border-white/40 dark:border-white/15 p-6 text-center transition-all duration-300 hover:from-white/90 hover:to-white/50 dark:hover:from-gray-800/90 dark:hover:to-gray-800/50 hover:border-white/60 dark:hover:border-white/20 hover:shadow-xl hover:-translate-y-1"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/15 to-blue-500/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+CiAgPHBhdGggZD0iTTAgMGg2MHY2MEgweiIgZmlsbD0ibm9uZSIvPgogIDxwYXRoIGQ9Ik0zMCAxNUw0NSAzMEwzMCA0NUwxNSAzMFoiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjIiIG9wYWNpdHk9IjAuMiIvPgo8L3N2Zz4=')] bg-repeat"></div>
            </div>

            <div className="relative z-10 p-4 mb-3 mx-auto rounded-2xl bg-gradient-to-br from-green-100/90 to-green-200/70 dark:from-green-900/60 dark:to-green-800/40 backdrop-blur-sm transition-all duration-300 group-hover:rotate-6 group-hover:shadow-xl group-hover:scale-110">
              <Calendar className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto" />
            </div>
            <p className="relative z-10 text-sm font-medium text-gray-900 dark:text-white">
              Schedule Service
            </p>
          </button>

          <button
            onClick={() => setShowPlateSearch(true)}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/80 to-white/40 dark:from-gray-800/80 dark:to-gray-800/40 backdrop-blur-md border border-white/40 dark:border-white/15 p-6 text-center transition-all duration-300 hover:from-white/90 hover:to-white/50 dark:hover:from-gray-800/90 dark:hover:to-gray-800/50 hover:border-white/60 dark:hover:border-white/20 hover:shadow-xl hover:-translate-y-1"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/15 to-yellow-500/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+CiAgPHBhdGggZD0iTTAgMGg2MHY2MEgweiIgZmlsbD0ibm9uZSIvPgogIDxwYXRoIGQ9Ik0zMCAxNUw0NSAzMEwzMCA0NUwxNSAzMFoiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjIiIG9wYWNpdHk9IjAuMiIvPgo8L3N2Zz4=')] bg-repeat"></div>
            </div>

            <div className="relative z-10 p-4 mb-3 mx-auto rounded-2xl bg-gradient-to-br from-orange-100/90 to-orange-200/70 dark:from-orange-900/60 dark:to-orange-800/40 backdrop-blur-sm transition-all duration-300 group-hover:rotate-6 group-hover:shadow-xl group-hover:scale-110">
              <Car className="w-8 h-8 text-orange-600 dark:text-orange-400 mx-auto" />
            </div>
            <p className="relative z-10 text-sm font-medium text-gray-900 dark:text-white">
              Vehicle Lookup
            </p>
          </button>

          <button
            onClick={() => setShowReports(true)}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/80 to-white/40 dark:from-gray-800/80 dark:to-gray-800/40 backdrop-blur-md border border-white/40 dark:border-white/15 p-6 text-center transition-all duration-300 hover:from-white/90 hover:to-white/50 dark:hover:from-gray-800/90 dark:hover:to-gray-800/50 hover:border-white/60 dark:hover:border-white/20 hover:shadow-xl hover:-translate-y-1"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/15 to-pink-500/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+CiAgPHBhdGggZD0iTTAgMGg2MHY2MEgweiIgZmlsbD0ibm9uZSIvPgogIDxwYXRoIGQ9Ik0zMCAxNUw0NSAzMEwzMCA0NUwxNSAzMFoiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjIiIG9wYWNpdHk9IjAuMiIvPgo8L3N2Zz4=')] bg-repeat"></div>
            </div>

            <div className="relative z-10 p-4 mb-3 mx-auto rounded-2xl bg-gradient-to-br from-purple-100/90 to-purple-200/70 dark:from-purple-900/60 dark:to-purple-800/40 backdrop-blur-sm transition-all duration-300 group-hover:rotate-6 group-hover:shadow-xl group-hover:scale-110">
              <BarChart3 className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto" />
            </div>
            <p className="relative z-10 text-sm font-medium text-gray-900 dark:text-white">
              Generate Report
            </p>
          </button>
        </div>
      </div>

      {/* Detail Modal */}
      {isModalOpen && selectedTicket && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Repair Ticket #${selectedTicket.ticket_number}`}
          size="lg"
        >
          <div className="space-y-6">
            {/* Header with gradient background */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-5 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center">
                    <span className="mr-3 bg-white/20 p-2 rounded-lg">
                      <Wrench className="w-6 h-6" />
                    </span>
                    Repair Ticket #{selectedTicket.ticket_number}
                  </h2>
                  <div className="flex items-center mt-2 space-x-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${selectedTicket.status === "in progress" ? "bg-blue-500/30" :
                      selectedTicket.status === "inspection" || selectedTicket.status === "ready for inspection" ? "bg-purple-500/30" :
                        selectedTicket.status === "awaiting bill" ? "bg-yellow-500/30" : "bg-green-500/30"
                      }`}>
                      {selectedTicket.status.replace(/-/g, " ").toUpperCase()}
                    </span>
                    <span className="flex items-center">
                      {getPriorityIndicator(selectedTicket.priority)}
                      <span className="ml-1">{selectedTicket.priority} Priority</span>
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-80">Created</p>
                  <p className="font-medium">{formatDate(selectedTicket.created_at)}</p>
                </div>
              </div>
            </div>

            {/* Customer and Vehicle Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2 text-blue-500" />
                  Customer Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Customer Name</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedTicket.customer_name}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <Car className="w-5 h-5 mr-2 text-green-500" />
                  Vehicle Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Vehicle</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedTicket.vehicle_info}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">License Plate</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedTicket.license_plate}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Repair Details */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Wrench className="w-5 h-5 mr-2 text-orange-500" />
                Repair Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Description</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedTicket.description}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Repair Type</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedTicket.type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Mechanic</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedTicket.mechanic_assign || selectedTicket.outsource_mechanic?.name || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Inspector</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedTicket.inspector_assign || '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Created Date</p>
                  <p className="font-medium text-gray-900 dark:text-white">{formatDate(selectedTicket.created_at)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Est. Completion</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(selectedTicket.estimated_completion_date)}
                  </p>
                </div>
              </div>
            </div>

            {/* Parts Used */}
            {selectedTicket.ordered_parts.length > 0 && (
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-yellow-500" />
                  Parts Used
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead>
                      <tr className="bg-gray-100 dark:bg-gray-800/50">
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Part Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Quantity</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {selectedTicket.ordered_parts.map((part) => (
                        <tr key={part.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{part.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{part.quantity}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 text-xs rounded-full ${part.status === "ordered" ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" :
                              part.status === "delivered" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" :
                                "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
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

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 text-gray-800 dark:text-gray-200 rounded-lg font-medium transition-all duration-300 hover:shadow-md hover:from-gray-300 hover:to-gray-400 dark:hover:from-gray-600 dark:hover:to-gray-700"
              >
                Close
              </button>
              <button className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg font-medium transition-all duration-300 hover:shadow-lg hover:from-blue-700 hover:to-indigo-800 flex items-center">
                <Wrench className="w-4 h-4 mr-2" />
                Update Status
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Customer Modal */}
      {showAddCustomerModal && (
        <AddCustomerModal
          isOpen={showAddCustomerModal}
          onClose={() => setShowAddCustomerModal(false)}
        />
      )}

      {/* Appointment Scheduler Modal */}
      {showAppointmentScheduler && (
        <Modal
          isOpen={showAppointmentScheduler}
          onClose={() => setShowAppointmentScheduler(false)}
          title="Appointment Scheduler"
          size="xl"
        >
          <div className="p-1">
            <AppointmentScheduler />
          </div>
        </Modal>
      )}

      {/* Plate Search Modal */}
      {showPlateSearch && (
        <Modal
          isOpen={showPlateSearch}
          onClose={() => setShowPlateSearch(false)}
          title="Vehicle Lookup"
          size="xl"
        >
          <div className="p-1">
            <PlateSearch />
          </div>
        </Modal>
      )}

      {/* Reports Modal */}
      {showReports && (
        <Modal
          isOpen={showReports}
          onClose={() => setShowReports(false)}
          title="Generate Report"
          size="xl"
        >
          <div className="p-1">
            <Reports />
          </div>
        </Modal>
      )}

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
        
        /* Custom scrollbar */
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.5);
          border-radius: 3px;
        }
        .dark .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: rgba(75, 85, 99, 0.5);
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background-color: rgba(156, 163, 175, 0.8);
        }
        .dark .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background-color: rgba(75, 85, 99, 0.8);
        }
      `}</style>
    </div>
  );
};

export default Dashboard;