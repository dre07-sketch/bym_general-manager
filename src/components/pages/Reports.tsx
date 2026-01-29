import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  Users,
  Car,
  Download,
  Eye
} from 'lucide-react';
import Modal from '../ui/Modal';
import Badge from '../ui/badge';

// TypeScript Interfaces
interface FinancialReportData {

  totalRevenue: number;
  monthlyGrowth: number;
  serviceRevenue: number;
  partsRevenue: number;
  topServices: Array<{
    name: string;
    count: number;
    revenue: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    revenue: number;
  }>;
}

interface PerformanceReportData {
  averageCompletionTime: number;
  customerSatisfaction: number;
  employeeEfficiency: number;
  serviceQuality: number;
  mechanics: Array<{
    name: string;
    jobs: number;
    efficiency: number;
    satisfaction: number;
  }>;
}

interface CustomerReportData {
  totalCustomers: number;
  newCustomers: number;
  customerSatisfaction: number;
  retentionRate: number;
  topCustomers: Array<{
    name: string;
    serviceCount: number;
    totalSpent: number;
  }>;
}

interface InventoryReportData {
  lowStockItems: Array<{
    name: string;
    category: string;
    quantity: number;
    min_stock_level: number;
  }>;
  mostUsedParts: Array<{
    name: string;
    category: string;
    totalUsed: number;
    ticketsUsed: number;
  }>;
  inventoryValue: number;
  totalItems: number;
  recentMovements: Array<{
    type: string;
    name: string;
    quantity: number;
    transaction_date: string;
    reference: string;
  }>;
}

interface QuickStats {
  totalRevenue: number;
  revenueGrowth: number;
  servicesCompleted: number;
  customerSatisfaction: number;
  avgCompletionTime: number;
}

interface ReportType {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
}

const Reports: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState<string>('financial');
  const [dateRange, setDateRange] = useState<string>('month');
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [reportData, setReportData] = useState<FinancialReportData | PerformanceReportData | CustomerReportData | InventoryReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [, setError] = useState<string | null>(null);
  const [quickStats, setQuickStats] = useState<QuickStats | null>(null);

  const reportTypes: ReportType[] = [
    { id: 'financial', name: 'Financial Reports', icon: DollarSign, color: 'green' },
    { id: 'performance', name: 'Performance Metrics', icon: TrendingUp, color: 'blue' },
    { id: 'customer', name: 'Customer Analytics', icon: Users, color: 'purple' },
    { id: 'inventory', name: 'Inventory Reports', icon: Car, color: 'orange' }
  ];

  // Fetch quick stats on component mount
  useEffect(() => {
    fetchQuickStats();
  }, []);

  // Fetch quick stats
  const fetchQuickStats = async () => {
    try {
      setLoading(true);

      // Fetch all stats in parallel
      const [financialRes, performanceRes, customerRes] = await Promise.all([
        fetch('https://ipamanager.bymsystem.com/api/reports/financial?period=month'),
        fetch('https://ipamanager.bymsystem.com/api/reports/performance?period=month'),
        fetch('https://ipamanager.bymsystem.com/api/reports/customer?period=month')
      ]);

      if (!financialRes.ok || !performanceRes.ok || !customerRes.ok) {
        throw new Error('Failed to fetch stats');
      }

      const financialData = await financialRes.json() as FinancialReportData;
      const performanceData = await performanceRes.json() as PerformanceReportData;
      const customerData = await customerRes.json() as CustomerReportData;

      setQuickStats({
        totalRevenue: financialData.totalRevenue,
        revenueGrowth: financialData.monthlyGrowth,
        servicesCompleted: customerData.newCustomers,
        customerSatisfaction: performanceData.customerSatisfaction,
        avgCompletionTime: performanceData.averageCompletionTime
      });
    } catch (err) {
      console.error('Error fetching quick stats:', err);
      setError(err instanceof Error ? err.message : 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  // Generate report
  const generateReport = async (type: string) => {
    try {
      setLoading(true);
      setSelectedReport(type);

      const response = await fetch(`https://ipamanager.bymsystem.com/api/reports/${type}?period=${dateRange}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch ${type} report`);
      }

      const data = await response.json();
      setReportData(data);
      setIsReportModalOpen(true);
    } catch (err) {
      console.error(`Error fetching ${type} report:`, err);
      setError(err instanceof Error ? err.message : 'Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  // Export report
  const exportReport = (format: string) => {
    // In a real app, you would generate and download the report
    alert(`Exporting ${selectedReport} report as ${format.toUpperCase()}`);
  };

  if (loading && !quickStats) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports & Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generate comprehensive business reports and insights
          </p>
        </div>
        <div className="flex space-x-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* Quick Stats */}
      {quickStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              label: 'Total Revenue',
              value: `$${quickStats.totalRevenue.toLocaleString()}`,
              change: `${quickStats.revenueGrowth >= 0 ? '+' : ''}${quickStats.revenueGrowth}%`,
              icon: DollarSign,
              color: 'green'
            },
            {
              label: 'Services Completed',
              value: quickStats.servicesCompleted.toString(),
              change: '+8.3%',
              icon: Car,
              color: 'blue'
            },
            {
              label: 'Customer Satisfaction',
              value: `${quickStats.customerSatisfaction}/5`,
              change: '+0.2',
              icon: Users,
              color: 'purple'
            },
            {
              label: 'Avg. Completion Time',
              value: `${quickStats.avgCompletionTime} days`,
              change: '-0.3',
              icon: TrendingUp,
              color: 'orange'
            }
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{stat.value}</p>
                    <p className={`text-sm mt-1 ${stat.change.startsWith('+') ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                      {stat.change} from last month
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/40`}>
                    <Icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Report Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {reportTypes.map((report) => {
          const Icon = report.icon;
          return (
            <div
              key={report.id}
              className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-${report.color}-100 dark:bg-${report.color}-900/40`}>
                  <Icon className={`w-6 h-6 text-${report.color}-600 dark:text-${report.color}-400`} />
                </div>
                <Badge variant="info">Available</Badge>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{report.name}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {report.id === 'financial' && 'Revenue, expenses, and profit analysis'}
                {report.id === 'performance' && 'Employee productivity and service metrics'}
                {report.id === 'customer' && 'Customer behavior and satisfaction data'}
                {report.id === 'inventory' && 'Parts usage and inventory levels'}
              </p>
              <div className="flex space-x-2">
                <button
                  onClick={() => generateReport(report.id)}
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </>
                  )}
                </button>
                <button
                  onClick={() => exportReport('pdf')}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Report Builder */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Custom Report Builder</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Report Type</label>
            <select className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white">
              <option>Financial Summary</option>
              <option>Service Analysis</option>
              <option>Customer Report</option>
              <option>Employee Performance</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
            >
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
              <option value="quarter">Last 3 months</option>
              <option value="year">Last 12 months</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Format</label>
            <select className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white">
              <option>PDF</option>
              <option>Excel</option>
              <option>CSV</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => generateReport('financial')} // Default to financial for demo
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Reports</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Report Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Generated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  Monthly Financial Summary
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">Financial</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">2 hours ago</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge variant="success">Ready</Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => generateReport('financial')}
                      className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      View
                    </button>
                    <button
                      onClick={() => exportReport('pdf')}
                      className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                    >
                      Download
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  Employee Performance Q1
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">Performance</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">1 day ago</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge variant="success">Ready</Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => generateReport('performance')}
                      className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      View
                    </button>
                    <button
                      onClick={() => exportReport('excel')}
                      className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                    >
                      Download
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Enhanced Report Modal */}
      <Modal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        title={`${reportTypes.find(r => r.id === selectedReport)?.name || 'Report'} Details`}
        size="xl"
      >
        {reportData && (
          <div className="space-y-6 text-left">
            {/* Report Header with Summary Stats */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 p-4 rounded-xl border border-blue-100 dark:border-gray-600 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  {reportTypes.find(r => r.id === selectedReport)?.icon && (
                    <div className={`p-2 rounded-lg bg-${reportTypes.find(r => r.id === selectedReport)?.color}-100 dark:bg-${reportTypes.find(r => r.id === selectedReport)?.color}-900/30`}>
                      {React.createElement(reportTypes.find(r => r.id === selectedReport)?.icon || DollarSign, {
                        className: `w-6 h-6 text-${reportTypes.find(r => r.id === selectedReport)?.color}-600 dark:text-${reportTypes.find(r => r.id === selectedReport)?.color}-400`
                      })}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {selectedReport === 'financial' && `$${(typeof (reportData as FinancialReportData).totalRevenue === 'number' ? (reportData as FinancialReportData).totalRevenue : 0).toLocaleString()}`}
                      {selectedReport === 'performance' && `${(typeof (reportData as PerformanceReportData).customerSatisfaction === 'number' ? (reportData as PerformanceReportData).customerSatisfaction : 0)}/5 Satisfaction`}
                      {selectedReport === 'customer' && `${(typeof (reportData as CustomerReportData).totalCustomers === 'number' ? (reportData as CustomerReportData).totalCustomers : 0)} Customers`}
                      {selectedReport === 'inventory' && `${(typeof (reportData as InventoryReportData).totalItems === 'number' ? (reportData as InventoryReportData).totalItems : 0)} Items`}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {dateRange.charAt(0).toUpperCase() + dateRange.slice(1)} Report • Generated {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => exportReport('pdf')}
                    className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center text-sm"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    PDF
                  </button>
                  <button
                    onClick={() => exportReport('excel')}
                    className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center text-sm"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Excel
                  </button>
                </div>
              </div>
            </div>

            {/* Financial Report */}
            {selectedReport === 'financial' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Main Revenue Card */}
                  <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <DollarSign className="w-5 h-5 mr-2 text-green-600 dark:text-green-400" />
                      Revenue Breakdown
                    </h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <span className="text-gray-700 dark:text-gray-300 font-medium">Total Revenue</span>
                        <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                          ${(typeof (reportData as FinancialReportData).totalRevenue === 'number' ? (reportData as FinancialReportData).totalRevenue : 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Service Revenue</div>
                          <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                            ${(typeof (reportData as FinancialReportData).serviceRevenue === 'number' ? (reportData as FinancialReportData).serviceRevenue : 0).toLocaleString()}
                          </div>
                          <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                            {typeof (reportData as FinancialReportData).totalRevenue === 'number' && typeof (reportData as FinancialReportData).serviceRevenue === 'number' && (reportData as FinancialReportData).totalRevenue > 0
                              ? `${Math.round(((reportData as FinancialReportData).serviceRevenue / (reportData as FinancialReportData).totalRevenue) * 100)}% of total`
                              : '0% of total'}
                          </div>
                        </div>
                        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Parts Revenue</div>
                          <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
                            ${(typeof (reportData as FinancialReportData).partsRevenue === 'number' ? (reportData as FinancialReportData).partsRevenue : 0).toLocaleString()}
                          </div>
                          <div className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                            {typeof (reportData as FinancialReportData).totalRevenue === 'number' && typeof (reportData as FinancialReportData).partsRevenue === 'number' && (reportData as FinancialReportData).totalRevenue > 0
                              ? `${Math.round(((reportData as FinancialReportData).partsRevenue / (reportData as FinancialReportData).totalRevenue) * 100)}% of total`
                              : '0% of total'}
                          </div>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 dark:text-gray-400">Monthly Growth</span>
                          <span className={`font-bold ${((reportData as FinancialReportData).monthlyGrowth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}`}>
                            {typeof (reportData as FinancialReportData).monthlyGrowth === 'number' ?
                              ((reportData as FinancialReportData).monthlyGrowth >= 0 ? '+' : '') + (reportData as FinancialReportData).monthlyGrowth.toFixed(1) + '%'
                              : '0.0%'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Top Services Card */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <TrendingUp className="w-5 h-5 mr-2 text-orange-600 dark:text-orange-400" />
                      Top Services
                    </h4>
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                      {Array.isArray((reportData as FinancialReportData).topServices) && (reportData as FinancialReportData).topServices.length > 0 ? (
                        (reportData as FinancialReportData).topServices.map((service, index) => (
                          <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                            <div className="flex justify-between items-start mb-1">
                              <h5 className="font-medium text-gray-900 dark:text-white text-sm">{service.name || 'Unnamed Service'}</h5>
                              <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs px-2 py-1 rounded font-medium">
                                {typeof service.count === 'number' ? service.count : 0} services
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                                <div
                                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                                  style={{ width: `${Math.min(100, (typeof service.revenue === 'number' ? service.revenue : 0) / Math.max(1, (reportData as FinancialReportData).topServices[0]?.revenue || 1) * 100)}%` }}
                                ></div>
                              </div>
                              <span className="font-bold text-gray-900 dark:text-white text-sm min-w-fit">
                                ${typeof service.revenue === 'number' ? service.revenue.toLocaleString() : '0'}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                          <p>No service data available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Monthly Trend Chart */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
                    Monthly Revenue Trend
                  </h4>
                  <div className="overflow-x-auto">
                    <div className="flex space-x-4 pb-4">
                      {Array.isArray((reportData as FinancialReportData).monthlyTrend) && (reportData as FinancialReportData).monthlyTrend.length > 0 ? (
                        (reportData as FinancialReportData).monthlyTrend.map((item, index) => {
                          const maxValue = Math.max(...(reportData as FinancialReportData).monthlyTrend.map(t => typeof t.revenue === 'number' ? t.revenue : 0));
                          const height = maxValue > 0 ? (typeof item.revenue === 'number' ? item.revenue : 0) / maxValue * 100 : 0;

                          return (
                            <div key={index} className="flex-1 flex flex-col items-center group">
                              <div className="relative w-full max-w-20 mx-auto">
                                <div
                                  className="bg-gradient-to-t from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-500 rounded-t-lg transition-all duration-300 group-hover:from-blue-600 group-hover:to-blue-700"
                                  style={{ height: `${Math.max(20, height)}%`, minHeight: '60px' }}
                                ></div>
                                <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                                  ${typeof item.revenue === 'number' ? item.revenue.toLocaleString() : '0'}
                                </div>
                              </div>
                              <div className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                {item.month || `Month ${index + 1}`}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400 w-full">
                          <p>No trend data available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Performance Report */}
            {selectedReport === 'performance' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Key Metrics Cards */}
                  {[
                    {
                      label: 'Avg. Completion Time',
                      value: `${typeof (reportData as PerformanceReportData).averageCompletionTime === 'number' ? (reportData as PerformanceReportData).averageCompletionTime : 0} days`,
                      icon: TrendingUp,
                      color: 'blue',
                      trend: 'down'
                    },
                    {
                      label: 'Customer Satisfaction',
                      value: `${typeof (reportData as PerformanceReportData).customerSatisfaction === 'number' ? (reportData as PerformanceReportData).customerSatisfaction : 0}/5`,
                      icon: Users,
                      color: 'green',
                      trend: 'up'
                    },
                    {
                      label: 'Employee Efficiency',
                      value: `${typeof (reportData as PerformanceReportData).employeeEfficiency === 'number' ? (reportData as PerformanceReportData).employeeEfficiency : 0}%`,
                      icon: DollarSign,
                      color: 'purple',
                      trend: 'up'
                    },
                    {
                      label: 'Service Quality',
                      value: `${typeof (reportData as PerformanceReportData).serviceQuality === 'number' ? (reportData as PerformanceReportData).serviceQuality : 0}%`,
                      icon: Car,
                      color: 'orange',
                      trend: 'up'
                    }
                  ].map((metric, index) => {
                    const Icon = metric.icon;
                    return (
                      <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`p-2 rounded-lg bg-${metric.color}-100 dark:bg-${metric.color}-900/20`}>
                            <Icon className={`w-5 h-5 text-${metric.color}-600 dark:text-${metric.color}-400`} />
                          </div>
                          {metric.trend === 'up' && (
                            <div className="bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 px-2 py-1 rounded-full text-xs font-medium">
                              ↑ Improving
                            </div>
                          )}
                          {metric.trend === 'down' && (
                            <div className="bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-xs font-medium">
                              ↓ Decreasing
                            </div>
                          )}
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{metric.value}</h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">{metric.label}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Top Performers */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <Users className="w-5 h-5 mr-2 text-purple-600 dark:text-purple-400" />
                    Top Performing Mechanics
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Mechanic</th>
                          <th className="text-center py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Jobs Completed</th>
                          <th className="text-center py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Efficiency</th>
                          <th className="text-center py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Satisfaction</th>
                          <th className="text-right py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Performance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.isArray((reportData as PerformanceReportData).mechanics) && (reportData as PerformanceReportData).mechanics.length > 0 ? (
                          (reportData as PerformanceReportData).mechanics.map((mechanic, index) => (
                            <tr key={index} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors last:border-b-0">
                              <td className="py-4 px-4 font-medium text-gray-900 dark:text-white">{mechanic.name || 'Unnamed Mechanic'}</td>
                              <td className="py-4 px-4 text-center text-gray-700 dark:text-gray-300">{typeof mechanic.jobs === 'number' ? mechanic.jobs : 0}</td>
                              <td className="py-4 px-4 text-center">
                                <div className="flex items-center justify-center">
                                  <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                                    <div
                                      className="bg-blue-500 h-2 rounded-full"
                                      style={{ width: `${typeof mechanic.efficiency === 'number' ? mechanic.efficiency : 0}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-gray-700 dark:text-gray-300 text-sm font-medium">{typeof mechanic.efficiency === 'number' ? mechanic.efficiency : 0}%</span>
                                </div>
                              </td>
                              <td className="py-4 px-4 text-center">
                                <div className="flex items-center justify-center">
                                  <span className="text-yellow-500 mr-1">★</span>
                                  <span className="text-gray-700 dark:text-gray-300 font-medium">{typeof mechanic.satisfaction === 'number' ? mechanic.satisfaction : 0}</span>
                                </div>
                              </td>
                              <td className="py-4 px-4 text-right">
                                <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                  <div
                                    className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full"
                                    style={{
                                      width: `${(
                                        (typeof mechanic.efficiency === 'number' ? mechanic.efficiency : 0) * 0.4 +
                                        (typeof mechanic.satisfaction === 'number' ? mechanic.satisfaction : 0) * 20 * 0.6
                                      )}%`
                                    }}
                                  ></div>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-gray-500 dark:text-gray-400">
                              No mechanic data available
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Customer Report */}
            {selectedReport === 'customer' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Customer Overview */}
                  <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <Users className="w-5 h-5 mr-2 text-purple-600 dark:text-purple-400" />
                      Customer Overview
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'Total Customers', value: typeof (reportData as CustomerReportData).totalCustomers === 'number' ? (reportData as CustomerReportData).totalCustomers.toLocaleString() : '0', color: 'blue' },
                        { label: 'New Customers', value: typeof (reportData as CustomerReportData).newCustomers === 'number' ? (reportData as CustomerReportData).newCustomers.toLocaleString() : '0', color: 'green' },
                        { label: 'Satisfaction', value: `${typeof (reportData as CustomerReportData).customerSatisfaction === 'number' ? (reportData as CustomerReportData).customerSatisfaction : 0}/5`, color: 'yellow' },
                        { label: 'Retention Rate', value: `${typeof (reportData as CustomerReportData).retentionRate === 'number' ? (reportData as CustomerReportData).retentionRate : 0}%`, color: 'purple' }
                      ].map((stat, index) => (
                        <div key={index} className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className={`text-2xl font-bold text-${stat.color}-600 dark:text-${stat.color}-400 mb-1`}>{stat.value}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">{stat.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Customer Growth Chart */}
                    <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                      <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Customer Growth</h5>
                      <div className="flex items-end space-x-2 h-32">
                        {[75, 85, 65, 90, 70, 88, 95].map((height, index) => (
                          <div key={index} className="flex-1 flex flex-col items-center">
                            <div
                              className="w-full bg-gradient-to-t from-purple-500 to-purple-600 dark:from-purple-600 dark:to-purple-500 rounded-t transition-all duration-300 hover:from-purple-600 hover:to-purple-700"
                              style={{ height: `${height}%` }}
                            ></div>
                            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][index]}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Top Customers */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <Users className="w-5 h-5 mr-2 text-orange-600 dark:text-orange-400" />
                      Top Customers
                    </h4>
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                      {Array.isArray((reportData as CustomerReportData).topCustomers) && (reportData as CustomerReportData).topCustomers.length > 0 ? (
                        (reportData as CustomerReportData).topCustomers.map((customer, index) => (
                          <div key={index} className={`border border-gray-200 dark:border-gray-700 rounded-lg p-3 ${index < 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 border-yellow-200 dark:border-yellow-800' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'} transition-colors`}>
                            <div className="flex justify-between items-start">
                              <div>
                                <h5 className="font-medium text-gray-900 dark:text-white">{customer.name || 'Unnamed Customer'}</h5>
                                <div className="flex items-center mt-1 text-xs">
                                  <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded mr-2">
                                    {typeof customer.serviceCount === 'number' ? customer.serviceCount : 0} services
                                  </span>
                                  <span className="text-gray-600 dark:text-gray-400">
                                    ${typeof customer.totalSpent === 'number' ? customer.totalSpent.toLocaleString() : '0'} total
                                  </span>
                                </div>
                              </div>
                              {index < 3 && (
                                <div className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 px-2 py-1 rounded-full text-xs font-bold">
                                  #{index + 1}
                                </div>
                              )}
                            </div>
                            {index < 3 && (
                              <div className="mt-2 w-full bg-yellow-200 dark:bg-yellow-800/30 rounded-full h-1">
                                <div
                                  className="bg-gradient-to-r from-yellow-500 to-orange-500 h-1 rounded-full"
                                  style={{ width: `${100 - index * 15}%` }}
                                ></div>
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                          <p>No customer data available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Customer Satisfaction Details */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Customer Satisfaction Analysis</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <div className="text-2xl text-yellow-500 mr-2">★★★★★</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Excellent (5 stars)</div>
                      </div>
                      <div className="text-2xl font-bold text-green-600 dark:text-green-400">68%</div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                      </div>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <div className="text-2xl text-yellow-500 mr-2">★★★★</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Good (4 stars)</div>
                      </div>
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">22%</div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '22%' }}></div>
                      </div>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <div className="text-2xl text-yellow-500 mr-2">★★★</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Average (3 stars & below)</div>
                      </div>
                      <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">10%</div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                        <div className="bg-orange-500 h-2 rounded-full" style={{ width: '10%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Inventory Report */}
            {selectedReport === 'inventory' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Inventory Overview */}
                  <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <Car className="w-5 h-5 mr-2 text-orange-600 dark:text-orange-400" />
                      Inventory Overview
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      {[
                        { label: 'Total Value', value: `$${typeof (reportData as InventoryReportData).inventoryValue === 'number' ? (reportData as InventoryReportData).inventoryValue.toLocaleString() : '0'}`, color: 'blue' },
                        { label: 'Total Items', value: typeof (reportData as InventoryReportData).totalItems === 'number' ? (reportData as InventoryReportData).totalItems.toLocaleString() : '0', color: 'green' },
                        { label: 'Low Stock', value: Array.isArray((reportData as InventoryReportData).lowStockItems) ? (reportData as InventoryReportData).lowStockItems.length.toString() : '0', color: 'red' },
                        { label: 'High Usage', value: Array.isArray((reportData as InventoryReportData).mostUsedParts) ? (reportData as InventoryReportData).mostUsedParts.length.toString() : '0', color: 'purple' }
                      ].map((stat, index) => (
                        <div key={index} className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className={`text-2xl font-bold text-${stat.color}-600 dark:text-${stat.color}-400 mb-1`}>{stat.value}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">{stat.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Low Stock Alert */}
                    {Array.isArray((reportData as InventoryReportData).lowStockItems) && (reportData as InventoryReportData).lowStockItems.length > 0 && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                        <div className="flex items-center mb-3">
                          <div className="bg-red-100 dark:bg-red-800/50 p-2 rounded-full mr-3">
                            <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                          </div>
                          <h5 className="text-red-800 dark:text-red-300 font-medium">Low Stock Alert</h5>
                        </div>
                        <p className="text-red-700 dark:text-red-300 text-sm mb-3">
                          {Array.isArray((reportData as InventoryReportData).lowStockItems) ? (reportData as InventoryReportData).lowStockItems.length : 0} items are below minimum stock levels. Immediate action recommended.
                        </p>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                          {Array.isArray((reportData as InventoryReportData).lowStockItems) && (reportData as InventoryReportData).lowStockItems.slice(0, 3).map((item, index) => (
                            <div key={index} className="flex justify-between items-center text-sm p-2 bg-red-100 dark:bg-red-800/30 rounded">
                              <span className="font-medium text-red-800 dark:text-red-300">{item.name || 'Unnamed Item'}</span>
                              <span className="bg-white dark:bg-gray-800 px-2 py-1 rounded text-xs font-medium">
                                {typeof item.quantity === 'number' ? item.quantity : 0} / {typeof item.min_stock_level === 'number' ? item.min_stock_level : 0}
                              </span>
                            </div>
                          ))}
                        </div>
                        {Array.isArray((reportData as InventoryReportData).lowStockItems) && (reportData as InventoryReportData).lowStockItems.length > 3 && (
                          <div className="text-right mt-2">
                            <span className="text-red-600 dark:text-red-400 text-xs">+{(reportData as InventoryReportData).lowStockItems.length - 3} more items</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Most Used Parts */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <TrendingUp className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
                      Most Used Parts
                    </h4>
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                      {Array.isArray((reportData as InventoryReportData).mostUsedParts) && (reportData as InventoryReportData).mostUsedParts.length > 0 ? (
                        (reportData as InventoryReportData).mostUsedParts.map((part, index) => (
                          <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h5 className="font-medium text-gray-900 dark:text-white text-sm">{part.name || 'Unnamed Part'}</h5>
                                <span className="text-xs text-gray-600 dark:text-gray-400">{part.category || 'Uncategorized'}</span>
                              </div>
                              <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs px-2 py-1 rounded font-medium">
                                {typeof part.ticketsUsed === 'number' ? part.ticketsUsed : 0} jobs
                              </span>
                            </div>
                            <div className="flex items-center">
                              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-3">
                                <div
                                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                                  style={{ width: `${Math.min(100, (typeof part.totalUsed === 'number' ? part.totalUsed : 0) / Math.max(1, (reportData as InventoryReportData).mostUsedParts[0]?.totalUsed || 1) * 100)}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-fit">
                                {typeof part.totalUsed === 'number' ? part.totalUsed : 0} used
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                          <p>No parts usage data available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Recent Stock Movements */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <Eye className="w-5 h-5 mr-2 text-green-600 dark:text-green-400" />
                    Recent Stock Movements
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Item</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Type</th>
                          <th className="text-center py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Quantity</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Reference</th>
                          <th className="text-right py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.isArray((reportData as InventoryReportData).recentMovements) && (reportData as InventoryReportData).recentMovements.length > 0 ? (
                          (reportData as InventoryReportData).recentMovements.map((movement, index) => (
                            <tr key={index} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors last:border-b-0">
                              <td className="py-4 px-4 font-medium text-gray-900 dark:text-white">{movement.name || 'Unnamed Item'}</td>
                              <td className="py-4 px-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${movement.type === 'IN'
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                    : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                  }`}>
                                  {movement.type === 'IN' ? 'Stock In' : 'Stock Out'}
                                </span>
                              </td>
                              <td className={`py-4 px-4 text-center font-medium ${movement.type === 'IN' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                }`}>
                                {movement.type === 'IN' ? '+' : '-'}{typeof movement.quantity === 'number' ? movement.quantity : 0}
                              </td>
                              <td className="py-4 px-4 text-gray-700 dark:text-gray-300 text-sm">{movement.reference || 'N/A'}</td>
                              <td className="py-4 px-4 text-right text-gray-600 dark:text-gray-400 text-sm">
                                {movement.transaction_date ? new Date(movement.transaction_date).toLocaleDateString() : 'N/A'}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-gray-500 dark:text-gray-400">
                              No recent stock movements
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Enhanced Export Buttons */}
            <div className="flex flex-wrap justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => exportReport('pdf')}
                className="px-5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center shadow-sm hover:shadow"
              >
                <Download className="w-4 h-4 mr-2" />
                Export as PDF
              </button>
              <button
                onClick={() => exportReport('excel')}
                className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center shadow-sm hover:shadow"
              >
                <Download className="w-4 h-4 mr-2" />
                Export as Excel
              </button>
              <button
                onClick={() => exportReport('csv')}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center shadow-sm hover:shadow"
              >
                <Download className="w-4 h-4 mr-2" />
                Export as CSV
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Reports;