import React, { useState, useEffect } from 'react';
import { AlertCircle, FileText, DollarSign, User, Package, Car, Wrench, Calendar, Tag } from 'lucide-react';
import Badge from '../ui/badge';
import Modal from '../ui/Modal';

// === 1. Define All Types FIRST ===
interface OrderedPart {
  id: number;
  name: string;
  quantity: number;
  price: number;
  status: string;
}

interface Ticket {
  id: number;
  ticket_number: string;
  customer_name: string;
  vehicle_make: string;
  vehicle_model: string;
  license_plate: string;
  mechanic_assign: string;
  estimated_completion_date: string | null;
  ordered_parts: OrderedPart[];
  status: string;
}

interface BillForm {
  laborCost: string;
  taxRate: string;
  discount: string;
  notes: string;
}

// === 2. Main Component ===
const AwaitingBillScreen: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [billForm, setBillForm] = useState<BillForm>({
    laborCost: '',
    taxRate: '8.5',
    discount: '0',
    notes: ''
  });

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://ipamanager.bymsystem.com/api/tickets/in-progress');
        if (!response.ok) throw new Error('Failed to fetch tickets');

        // ✅ Properly type the API response
        const data: Ticket[] = await response.json();

        // ✅ Filter tickets with status "awaiting bill"
        const awaitingBill = data.filter((t: Ticket) =>
          t.status.toLowerCase().trim() === 'awaiting bill'
        );

        setTickets(awaitingBill);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  // Open modal
  const handleAddBill = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setBillForm({
      laborCost: '',
      taxRate: '8.5',
      discount: '0',
      notes: ''
    });
    setIsModalOpen(true);
  };

  // Handle form input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBillForm(prev => ({ ...prev, [name]: value }));
  };

  // Calculate totals
  const calculateTotals = () => {
    const partsTotal = selectedTicket?.ordered_parts.reduce(
      (sum, part) => sum + part.price * part.quantity,
      0
    ) || 0;

    const laborCost = parseFloat(billForm.laborCost) || 0;
    const taxRate = parseFloat(billForm.taxRate) || 0;
    const discount = parseFloat(billForm.discount) || 0;

    const subtotal = partsTotal + laborCost;
    const tax = (subtotal - discount) * (taxRate / 100);
    const total = subtotal + tax - discount;

    return { partsTotal, subtotal, tax, total };
  };

  const { partsTotal, subtotal, tax, total } = calculateTotals();

  // ✅ Submit bill to backend
  const handleSubmitBill = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTicket || !billForm.laborCost) {
      alert('Labor cost is required');
      return;
    }

    const payload = {
      ticket_number: selectedTicket.ticket_number,
      laborCost: billForm.laborCost,
      discount: billForm.discount,
      taxRate: billForm.taxRate,
      notes: billForm.notes
    };

    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/bill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        alert(`✅ Bill created! Total: Birr ${result.data.final_total.toFixed(2)}`);
        setIsModalOpen(false);
        // Optionally refresh the list
        setTickets(tickets.filter(t => t.ticket_number !== selectedTicket.ticket_number));
      } else {
        alert(`❌ Failed: ${result.message}`);
      }
    } catch (err) {
      console.error('Network error:', err);
      alert('❌ Network error. Could not create bill.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading tickets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20 min-h-screen">
        <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">Error Loading Tickets</h2>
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
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 pt-6">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Awaiting Bill
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              List of tickets ready for billing
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Tickets"
            value={tickets.length}
            icon={<FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />}
            color="blue"
          />
          <StatCard
            title="Avg. Parts"
            value={tickets.length > 0
              ? Math.round(tickets.reduce((sum, ticket) => sum + ticket.ordered_parts.length, 0) / tickets.length)
              : 0
            }
            icon={<Package className="w-8 h-8 text-green-600 dark:text-green-400" />}
            color="green"
          />
          <StatCard
            title="Pending Amount"
            value={`Birr ${tickets.reduce((sum, ticket) => {
              return sum + ticket.ordered_parts.reduce((partSum, part) => partSum + (part.price * part.quantity), 0);
            }, 0).toLocaleString()}`}
            icon={<DollarSign className="w-8 h-8 text-purple-600 dark:text-purple-400" />}
            color="purple"
          />
        </div>

        {/* Tickets List */}
        {tickets.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl shadow-sm border border-white/30 dark:border-white/10 p-12 text-center">
            <AlertCircle className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 dark:text-white">No tickets awaiting bill</h3>
            <p className="text-gray-600 dark:text-gray-400">All tickets have been billed or are in progress.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl shadow-sm border border-white/30 dark:border-white/10 p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200/60 dark:from-purple-900/50 dark:to-purple-800/30 backdrop-blur-sm shadow-lg">
                      <FileText className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {ticket.vehicle_make} {ticket.vehicle_model}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Ticket #{ticket.ticket_number}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                    Awaiting Bill
                  </Badge>
                </div>

                <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <User className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                    <span>Customer: {ticket.customer_name}</span>
                  </div>
                  <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <Calendar className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                    <span>
                      Est. Completion: {ticket.estimated_completion_date
                        ? new Date(ticket.estimated_completion_date).toLocaleDateString()
                        : 'N/A'
                      }
                    </span>
                  </div>
                  <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <Package className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                    <span>Parts: {ticket.ordered_parts.length} used</span>
                  </div>
                  {ticket.mechanic_assign && (
                    <div className="flex items-center p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                      <Wrench className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" />
                      <span>Mechanic: {ticket.mechanic_assign}</span>
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => handleAddBill(ticket)}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <DollarSign className="w-5 h-5" />
                    <span>Add Bill</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Bill Modal */}
        {isModalOpen && selectedTicket && (
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={`Create Bill for Ticket #${selectedTicket.ticket_number}`}
            size="3xl" // Changed from "2xl" to "3xl" for even wider modal
            className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-2xl border border-white/30 dark:border-white/10"
          >
            <form onSubmit={handleSubmitBill} className="space-y-6">
              {/* Service Details */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-4 md:p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30 shadow-sm">
                <div className="flex items-center mb-4">
                  <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                    <Car className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">Service Details</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Labor Cost (Birr) *
                    </label>
                    <input
                      type="number"
                      name="laborCost"
                      value={billForm.laborCost}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                      required
                      className="block w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
                      placeholder="e.g. 150.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Tax Rate (%)
                    </label>
                    <input
                      type="number"
                      name="taxRate"
                      value={billForm.taxRate}
                      onChange={handleChange}
                      step="0.1"
                      min="0"
                      max="100"
                      required
                      className="block w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Discount (Birr)
                    </label>
                    <input
                      type="number"
                      name="discount"
                      value={billForm.discount}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                      className="block w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Total (Birr)
                    </label>
                    <input
                      type="text"
                      value={`Birr ${total.toFixed(2)}`}
                      readOnly
                      className="block w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Parts Summary */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 p-4 md:p-6 rounded-2xl border border-green-100 dark:border-green-800/30 shadow-sm">
                <div className="flex items-center mb-4">
                  <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
                    <Package className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">Parts Used</h4>
                </div>

                {selectedTicket.ordered_parts.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-green-100 dark:border-green-800/30 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <table className="min-w-full divide-y divide-green-100 dark:divide-green-800/30">
                      <thead className="bg-green-50/50 dark:bg-green-900/20">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-green-800 dark:text-green-300 uppercase tracking-wider">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-green-800 dark:text-green-300 uppercase tracking-wider">Qty</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-green-800 dark:text-green-300 uppercase tracking-wider">Price</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-green-800 dark:text-green-300 uppercase tracking-wider">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedTicket.ordered_parts.map((part) => (
                          <tr key={part.id} className="hover:bg-green-50/30 dark:hover:bg-green-900/20 transition-colors">
                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{part.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{part.quantity}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">Birr {part.price.toFixed(2)}</td>
                            <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">
                              Birr {(part.price * part.quantity).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 p-4 text-center">No parts used.</p>
                )}
              </div>

              {/* Bill Summary */}
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/30 dark:to-violet-900/30 p-4 md:p-6 rounded-2xl border border-purple-100 dark:border-purple-800/30 shadow-sm">
                <div className="flex items-center mb-4">
                  <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-lg">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">Bill Summary</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Parts Total:</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">Birr {partsTotal.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Labor:</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">Birr {parseFloat(billForm.laborCost) || 0}</span>
                    </div>
                  </div>
                  <div className="p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Subtotal:</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">Birr {subtotal.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Tax ({billForm.taxRate}%):</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">Birr {tax.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-gradient-to-r from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30 rounded-xl border-t-4 border-purple-500 shadow-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Amount</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">Birr {total.toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Discount</p>
                      <p className="text-xl font-semibold text-gray-900 dark:text-white">Birr {parseFloat(billForm.discount).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/30 dark:to-amber-900/30 p-4 md:p-6 rounded-2xl border border-yellow-100 dark:border-yellow-800/30 shadow-sm">
                <div className="flex items-center mb-4">
                  <div className="p-2 mr-3 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 text-white shadow-lg">
                    <Tag className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">Notes (Optional)</h4>
                </div>
                <textarea
                  name="notes"
                  value={billForm.notes}
                  onChange={handleChange}
                  rows={3}
                  className="block w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
                  placeholder="Any additional notes for the customer..."
                />
              </div>

              {/* Actions */}
              <div className="flex space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Generate Bill
                </button>
              </div>
            </form>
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

// Reusable Stat Card Component - Updated to match DashboardCard style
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

export default AwaitingBillScreen;