import React, { useState, useEffect } from 'react';
import {
  Package,
  ArrowDown,
  ArrowUp,
  Search,
  AlertTriangle,
  RefreshCw,
  Download
} from 'lucide-react';
import Modal from '../ui/Modal';
import Badge from '../ui/badge';
// ✅ Import Recharts components
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

// TypeScript Interfaces
interface InventoryItem {
  id: number;
  item_id: string;
  name: string;
  category: string;
  quality_type: string;
  sku: string;
  price: number;
  quantity: number;
  min_stock_level: number;
  supplier: string;
  location: string;
  description: string;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  status: string;
}

interface StockHistory {
  id: number;
  item_id: string;
  item_name: string;
  type: 'IN' | 'OUT';
  quantity: number;
  transaction_date: string;
  reference: string | null;
  notes: string | null;
  created_at: string;
}

const StockManagement: React.FC = () => {
  // ✅ State declarations
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [history, setHistory] = useState<StockHistory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'inventory' | 'history'>('inventory');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [isAddStockModalOpen, setIsAddStockModalOpen] = useState(false);
  const [isRemoveStockModalOpen, setIsRemoveStockModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [transaction, setTransaction] = useState({
    quantity: '',
    reference: '',
    notes: ''
  });

  // ✅ Fetch inventory
  const fetchInventory = async () => {
    console.log('Fetching inventory...');
    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/stock/inventory');
      console.log('Response status:', response.status);
      if (!response.ok) throw new Error('Failed to fetch inventory');
      const data: InventoryItem[] = await response.json();
      console.log('Inventory data:', data);
      setInventory(data);
    } catch (err) {
      console.error('Error fetching inventory:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };


  // ✅ Fetch stock history
  const fetchHistory = async () => {
    console.log('Fetching stock history...');
    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/stock/history');
      console.log('Response status:', response.status);
      if (!response.ok) throw new Error('Failed to fetch stock history');
      const data: StockHistory[] = await response.json();
      console.log('Stock history data:', data);
      setHistory(data);
    } catch (err) {
      console.error('Error fetching stock history:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  // ✅ Load data on component mount
  useEffect(() => {
    fetchInventory();
    fetchHistory();
  }, []);

  // ✅ Handle refresh
  const handleRefresh = () => {
    setLoading(true);
    fetchInventory();
    fetchHistory();
  };

  // ✅ Handle add stock
  const handleAddStock = (item: InventoryItem) => {
    setSelectedItem(item);
    setTransaction({
      quantity: '',
      reference: '',
      notes: ''
    });
    setIsAddStockModalOpen(true);
  };

  // ✅ Handle remove stock
  const handleRemoveStock = (item: InventoryItem) => {
    setSelectedItem(item);
    setTransaction({
      quantity: '',
      reference: '',
      notes: ''
    });
    setIsRemoveStockModalOpen(true);
  };

  // ✅ Handle transaction input change
  const handleTransactionChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTransaction(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // ✅ Handle add stock submit
  const handleAddStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItem || !transaction.quantity || parseInt(transaction.quantity) <= 0) {
      alert('Please enter a valid quantity');
      return;
    }

    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/stock/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          itemId: selectedItem.item_id,
          quantity: parseInt(transaction.quantity),
          reference: transaction.reference,
          notes: transaction.notes
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add stock');
      }

      const result = await response.json();
      console.log('Stock added:', result);

      // Refresh data
      fetchInventory();
      fetchHistory();

      // Close modal
      setIsAddStockModalOpen(false);
      alert('Stock added successfully!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to add stock');
    }
  };

  // ✅ Handle remove stock submit
  const handleRemoveStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItem || !transaction.quantity || parseInt(transaction.quantity) <= 0) {
      alert('Please enter a valid quantity');
      return;
    }

    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/stock/remove', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          itemId: selectedItem.item_id,
          quantity: parseInt(transaction.quantity),
          reference: transaction.reference,
          notes: transaction.notes
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove stock');
      }

      const result = await response.json();
      console.log('Stock removed:', result);

      // Refresh data
      fetchInventory();
      fetchHistory();

      // Close modal
      setIsRemoveStockModalOpen(false);
      alert('Stock removed successfully!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to remove stock');
    }
  };

  // ✅ Get status badge
  const getStatusBadge = (status: string) => {
    const badgeVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      'Available': 'default',
      'Low Stock': 'destructive',
      'Out of Stock': 'destructive'
    };

    return (
      <Badge variant={badgeVariants[status] || 'outline'}>
        {status}
      </Badge>
    );
  };

  // ✅ Handle export CSV
  const handleExportCSV = () => {
    const csv = [
      ['Item ID', 'Name', 'Category', 'SKU', 'Price', 'Quantity', 'Min Stock Level', 'Supplier', 'Location', 'Status'],
      ...inventory.map(item => [
        item.item_id,
        item.name,
        item.category,
        item.sku,
        item.price,
        item.quantity,
        item.min_stock_level,
        item.supplier,
        item.location,
        item.status
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stock_inventory.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // ✅ Process data for charts
  const getStockByCategory = () => {
    const categoryMap: Record<string, number> = {};
    inventory.forEach(item => {
      categoryMap[item.category] = (categoryMap[item.category] || 0) + item.quantity;
    });
    return Object.entries(categoryMap).map(([name, quantity]) => ({ name, quantity }));
  };

  const getStockStatusDistribution = () => {
    const statusMap: Record<string, number> = {};
    inventory.forEach(item => {
      statusMap[item.status] = (statusMap[item.status] || 0) + 1;
    });
    return Object.entries(statusMap).map(([name, count]) => ({ name, count }));
  };

  const getStockMovementOverTime = () => {
    const dateMap: Record<string, { in: number; out: number }> = {};

    history.forEach(transaction => {
      const date = new Date(transaction.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });

      if (!dateMap[date]) {
        dateMap[date] = { in: 0, out: 0 };
      }

      if (transaction.type === 'IN') {
        dateMap[date].in += transaction.quantity;
      } else {
        dateMap[date].out += transaction.quantity;
      }
    });

    return Object.entries(dateMap).map(([date, values]) => ({
      date,
      in: values.in,
      out: values.out
    })).slice(-7); // Last 7 days
  };

  // ✅ Chart colors
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  // ✅ Render loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading stock data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Stock Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Monitor and manage your inventory and stock transactions
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleExportCSV}
            className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
          <button
            onClick={handleRefresh}
            className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>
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

      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-1 flex space-x-1">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'inventory'
            ? 'bg-blue-600 text-white shadow-sm'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <Package className="w-4 h-4" />
            <span>Inventory</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'history'
            ? 'bg-blue-600 text-white shadow-sm'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <ArrowDown className="w-4 h-4" />
            <span>Stock History</span>
          </div>
        </button>
      </div>

      {/* 📊 Stock Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* 📊 Bar Chart: Stock by Category */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Stock by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getStockByCategory()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="quantity" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 🥧 Pie Chart: Stock Status Distribution */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Stock Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={getStockStatusDistribution()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {getStockStatusDistribution().map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 📈 Line Chart: Stock Movement Over Time */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Stock Movement (Last 7 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getStockMovementOverTime()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="in" stroke="#00C49F" name="Stock In" />
                <Line type="monotone" dataKey="out" stroke="#FF8042" name="Stock Out" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {activeTab === 'inventory' && (
        <div className="space-y-6">
          {/* Search and Filter */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name, SKU, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
              >
                <option value="">All Categories</option>
                {Array.from(new Set(inventory.map(item => item.category))).map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Inventory List */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Current Inventory ({inventory.filter(item =>
                  item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  item.item_id.toLowerCase().includes(searchTerm.toLowerCase())
                ).length} items)
              </h3>
            </div>

            {inventory.length === 0 ? (
              <div className="p-12 text-center">
                <Package className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No items in inventory</h3>
                <p className="text-gray-600 dark:text-gray-400">Add items to get started.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Item</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">SKU</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Min Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {inventory
                      .filter(item => {
                        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.item_id.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesCategory = filterCategory === '' || item.category === filterCategory;
                        return matchesSearch && matchesCategory;
                      })
                      .map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{item.name}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">{item.item_id}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            {item.category}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            {item.sku}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            ${typeof item.price === 'number' ? item.price.toFixed(2) : parseFloat(item.price || '0').toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {item.quantity}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            {item.min_stock_level}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(item.status)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleAddStock(item)}
                                className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 hover:bg-green-50 dark:hover:bg-green-900/30 rounded transition-colors"
                              >
                                <ArrowUp className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleRemoveStock(item)}
                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                              >
                                <ArrowDown className="w-4 h-4" />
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

      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Stock History ({history.length} transactions)
              </h3>
            </div>

            {history.length === 0 ? (
              <div className="p-12 text-center">
                <ArrowDown className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No transactions found</h3>
                <p className="text-gray-600 dark:text-gray-400">Stock transactions will appear here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Item</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Reference</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {history.map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {new Date(transaction.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{transaction.item_name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{transaction.item_id}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={transaction.type === 'IN' ? 'default' : 'destructive'}>
                            {transaction.type}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {transaction.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {transaction.reference || '—'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {transaction.notes || '—'}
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

      {/* Add Stock Modal */}
      {isAddStockModalOpen && selectedItem && (
        <Modal
          isOpen={isAddStockModalOpen}
          onClose={() => setIsAddStockModalOpen(false)}
          title={`Add Stock: ${selectedItem.name}`}
          size="lg"
        >
          <form onSubmit={handleAddStockSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Quantity to Add *
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={transaction.quantity}
                  onChange={handleTransactionChange}
                  min="1"
                  required
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reference (Optional)
                </label>
                <input
                  type="text"
                  name="reference"
                  value={transaction.reference}
                  onChange={handleTransactionChange}
                  placeholder="e.g., PO12345, Delivery Note #678"
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notes (Optional)
              </label>
              <textarea
                name="notes"
                value={transaction.notes}
                onChange={handleTransactionChange}
                rows={3}
                placeholder="Additional notes about this transaction..."
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => setIsAddStockModalOpen(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center"
              >
                <ArrowUp className="w-4 h-4 mr-2" />
                Add Stock
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Remove Stock Modal */}
      {isRemoveStockModalOpen && selectedItem && (
        <Modal
          isOpen={isRemoveStockModalOpen}
          onClose={() => setIsRemoveStockModalOpen(false)}
          title={`Remove Stock: ${selectedItem.name}`}
          size="lg"
        >
          <form onSubmit={handleRemoveStockSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Quantity to Remove *
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={transaction.quantity}
                  onChange={handleTransactionChange}
                  min="1"
                  max={selectedItem.quantity}
                  required
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Current stock: {selectedItem.quantity}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reference (Optional)
                </label>
                <input
                  type="text"
                  name="reference"
                  value={transaction.reference}
                  onChange={handleTransactionChange}
                  placeholder="e.g., Used in Repair #TICK-12345"
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notes (Optional)
              </label>
              <textarea
                name="notes"
                value={transaction.notes}
                onChange={handleTransactionChange}
                rows={3}
                placeholder="Additional notes about this transaction..."
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => setIsRemoveStockModalOpen(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center"
              >
                <ArrowDown className="w-4 h-4 mr-2" />
                Remove Stock
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default StockManagement;