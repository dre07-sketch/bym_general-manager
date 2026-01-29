import React, { useState, useEffect } from 'react';
import {
  FileText,
  DollarSign,
  User,
  Clock,
  Wrench,
  HardDrive,
  CheckCircle,
  XCircle,
  Loader,
  Car,
  Calendar,
  Package,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Info
} from 'lucide-react';
import Badge from '../ui/badge';
import Modal from '../ui/Modal';

// === 1. Define All Types FIRST ===
interface OrderedPart {
  id: number;
  item_id: string;
  name: string;
  category: string;
  sku: string;
  quantity: number;
  price: number;
  status: string;
  ordered_at: string;
}
interface OutsourcePart {
  id: number;
  auto_id: number;
  ticket_number: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
  status: string;
  requested_at: string;
}
interface OutsourceLabor {
  mechanic_name: string;
  payment: number;
  work_done: string;
  notes: string;
}
interface Ticket {
  id: number;
  ticket_number: string;
  customer_name: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: number;
  license_plate: string | null;
  mechanic_assign: string | null;
  outsource_mechanic: string | null;
  estimated_completion_date: string | null;
  status: string;
  created_at: string;
}
interface BillForm {
  laborCost: string;
  discount: string;
  notes: string;
}
interface FetchedCosts {
  partsCost: number;
  outsourcedPartsCost: number;
  outsourcedLaborCost: number;
  parts: OrderedPart[];
  outsourceParts: OutsourcePart[];
  outsourceLabor: OutsourceLabor[];
}

// === 2. Main Component ===
const BillingScreen = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [billForm, setBillForm] = useState<BillForm>({
    laborCost: '',
    discount: '0',
    notes: ''
  });
  const [costs, setCosts] = useState<FetchedCosts | null>(null);
  const [modalStep, setModalStep] = useState<'details' | 'bill'>('details');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Helper: Safe currency formatting
  const formatCurrency = (value: unknown): string => {
    const num = typeof value === 'string' || typeof value === 'number' ? parseFloat(value as string) : 0;
    return isNaN(num) ? '0.00' : num.toFixed(2);
  };

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error' | 'warning') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch tickets with status 'awaiting bill'
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://ipamanager.bymsystem.com/api/billing/awaiting');
        if (!response.ok) throw new Error('Failed to fetch tickets');
        const data: Ticket[] = await response.json();
        setTickets(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        showToast('Failed to load tickets. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  // Open modal and fetch costs immediately
  const handleAddBill = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setModalStep('details');
    setBillForm({
      laborCost: '',
      discount: '0',
      notes: ''
    });
    setCosts(null);
    setIsModalOpen(true);
    setModalLoading(true);

    // Fetch costs immediately when opening modal
    fetch(`https://ipamanager.bymsystem.com/api/billing/ticket/${ticket.ticket_number}/details`)
      .then(async (res) => {
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errorText}`);
        }
        return res.json();
      })
      .then((data: FetchedCosts) => {
        setCosts(data);
        setBillForm((prev) => ({
          ...prev,
          laborCost: prev.laborCost || '0'
        }));
      })
      .catch((err) => {
        console.error('Fetch error:', err);
        setError('Failed to load billable items. Please try again.');
        showToast('Failed to load billable items. Please try again.', 'error');
      })
      .finally(() => {
        setModalLoading(false);
      });
  };

  // Handle form input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBillForm((prev) => ({ ...prev, [name]: value }));
  };

  // Calculate totals
  const calculateTotals = () => {
    const partsTotal = costs?.parts.reduce(
      (sum, part) => sum + (part.price * part.quantity),
      0
    ) || 0;

    const outsourcedPartsTotal = costs?.outsourceParts.reduce(
      (sum, part) => sum + (part.price * part.quantity),
      0
    ) || 0;

    const outsourcedLaborTotal = costs?.outsourceLabor.reduce(
      (sum, l) => sum + l.payment,
      0
    ) || 0;

    const laborCost = parseFloat(billForm.laborCost) || 0;
    const discount = parseFloat(billForm.discount) || 0;
    const taxRate = 15.0; // 15%
    const subtotal = partsTotal + outsourcedPartsTotal + laborCost + outsourcedLaborTotal;
    const tax = (subtotal - discount) * (taxRate / 100);
    const total = subtotal + tax - discount;

    return {
      partsTotal,
      outsourcedPartsTotal,
      laborCost,
      outsourcedLaborTotal,
      subtotal,
      tax,
      total,
      taxRate,
      discount
    };
  };

  const {
    partsTotal,
    outsourcedPartsTotal,
    laborCost,
    outsourcedLaborTotal,
    subtotal,
    tax,
    total,
    discount
  } = calculateTotals();

  // Submit bill to backend
  // Submit bill to backend
  const handleSubmitBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !billForm.laborCost) {
      showToast('Labor cost is required', 'error');
      return;
    }

    setSubmitting(true);
    const payload = {
      ticket_number: selectedTicket.ticket_number,
      customer_name: selectedTicket.customer_name,
      vehicle_info: `${selectedTicket.vehicle_make} ${selectedTicket.vehicle_model} (${selectedTicket.vehicle_year})`,
      labor_cost: laborCost,
      parts_cost: partsTotal,
      outsourced_parts_cost: outsourcedPartsTotal,
      outsourced_labor_cost: outsourcedLaborTotal,
      tax_rate: 15.0,
      discount: parseFloat(billForm.discount) || 0,
      notes: billForm.notes
    };

    try {
      // Create the bill
      const response = await fetch('https://ipamanager.bymsystem.com/api/billing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (response.ok && result.message?.includes('successfully')) {
        // Update ticket status to 'billed'
        try {
          const statusResponse = await fetch(`https://ipamanager.bymsystem.com/api/tickets/${selectedTicket.id}/status`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'billed' })
          });

          if (!statusResponse.ok) {
            console.error('Failed to update ticket status:', await statusResponse.text());
            showToast('Bill created successfully, but failed to update ticket status.', 'warning');
          } else {
            showToast(`Bill created successfully! Total: $${result.final_total.toFixed(2)}`, 'success');
          }
        } catch (statusErr) {
          console.error('Error updating ticket status:', statusErr);
          showToast('Bill created successfully, but failed to update ticket status.', 'warning');
        }

        // Remove the ticket from the list regardless of status update success
        setIsModalOpen(false);
        setTickets(tickets.filter((t) => t.ticket_number !== selectedTicket.ticket_number));
      } else {
        showToast(`Failed: ${result.error || result.message || 'Unknown error'}`, 'error');
      }
    } catch (err) {
      console.error('Network error:', err);
      showToast('Network error. Could not create bill.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Render skeleton loader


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
            : toast.type === 'warning'
              ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white'
              : 'bg-gradient-to-r from-red-500 to-rose-600 text-white'
            }`}>
            {toast.type === 'success' ? (
              <CheckCircle className="w-6 h-6" />
            ) : toast.type === 'warning' ? (
              <AlertTriangle className="w-6 h-6" />
            ) : (
              <XCircle className="w-6 h-6" />
            )}
            <span className="font-medium">{toast.message}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Billing Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Create invoices for completed services
            </p>
          </div>
          <div className="bg-white/20 dark:bg-gray-800/30 p-3 rounded-xl">
            <DollarSign className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Tickets Awaiting Bill"
            value={tickets.length}
            icon={<FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />}
            color="blue"
          />
          <StatCard
            title="Avg. Parts Cost"
            value={`$${tickets.length > 0
              ? (tickets.reduce((sum, _) => sum + 150, 0) / tickets.length).toFixed(2)
              : '0.00'
              }`}
            icon={<Package className="w-8 h-8 text-green-600 dark:text-green-400" />}
            color="green"
          />
          <StatCard
            title="Pending Revenue"
            value={`$${tickets.reduce((sum, _) => sum + 450, 0).toLocaleString()}`}
            icon={<DollarSign className="w-8 h-8 text-purple-600 dark:text-purple-400" />}
            color="purple"
          />
        </div>

        {/* Tickets List */}
        {tickets.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl shadow-sm border border-white/30 dark:border-white/10 p-12 text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 p-6 rounded-full">
                <CheckCircle className="w-16 h-16 text-green-500" />
              </div>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">All Caught Up!</h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto text-lg">
              All repairs have been billed or are still in progress. New tickets will appear here when they're ready for billing.
            </p>
          </div>
        ) : (
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl shadow-sm border border-white/30 dark:border-white/10 overflow-hidden">
            {/* Table Header */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <div className="col-span-5">Vehicle & Customer</div>
                <div className="col-span-2">Mechanic</div>
                <div className="col-span-2">Est. Completion</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1 text-right">Actions</div>
              </div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
                >
                  <div className="grid grid-cols-12 gap-4 items-center">
                    {/* Vehicle & Customer */}
                    <div className="col-span-5">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40">
                          <Car className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                            {ticket.vehicle_make} {ticket.vehicle_model}
                            {ticket.vehicle_year && ` (${ticket.vehicle_year})`}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Ticket #{ticket.ticket_number} • {ticket.customer_name}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Mechanic */}
                    <div className="col-span-2">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Wrench className="w-4 h-4 mr-2" />
                        {ticket.mechanic_assign || 'In-house'}
                      </div>
                    </div>

                    {/* Est. Completion */}
                    <div className="col-span-2">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Calendar className="w-4 h-4 mr-2" />
                        {ticket.estimated_completion_date
                          ? new Date(ticket.estimated_completion_date).toLocaleDateString()
                          : 'N/A'}
                      </div>
                    </div>

                    {/* Status */}
                    <div className="col-span-2">
                      <Badge variant="secondary" className="flex items-center space-x-1 px-3 py-1.5">
                        <Clock className="w-3 h-3" />
                        <span>Awaiting Bill</span>
                      </Badge>
                    </div>

                    {/* Actions */}
                    <div className="col-span-1 text-right">
                      <button
                        onClick={() => handleAddBill(ticket)}
                        className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white rounded-lg transition-all duration-300 transform hover:-translate-y-0.5 shadow-md hover:shadow-lg"
                      >
                        Add Bill
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </button>
                    </div>
                  </div>

                  {/* Additional Info Row */}
                  <div className="grid grid-cols-12 gap-4 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <div className="col-span-5">
                      {ticket.license_plate && (
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                          <span className="font-medium">License:</span> {ticket.license_plate}
                        </div>
                      )}
                    </div>
                    <div className="col-span-2">
                      {ticket.outsource_mechanic && (
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                          <HardDrive className="w-3 h-3 mr-1" />
                          Outsourced: {ticket.outsource_mechanic}
                        </div>
                      )}
                    </div>
                    <div className="col-span-2">
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Created: {ticket.created_at ? new Date(ticket.created_at).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                    <div className="col-span-3 text-right">
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Labor to be billed
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Enhanced Modal */}
        {isModalOpen && (
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title=""
            size="xl"
            className="bg-transparent backdrop-blur-md"
          >
            <div className="relative bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-2xl border border-white/30 dark:border-white/10 shadow-2xl overflow-hidden transform transition-all duration-300 scale-95 animate-scaleIn">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                      {modalStep === 'details' ? (
                        <FileText className="w-6 h-6" />
                      ) : (
                        <DollarSign className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">
                        {modalStep === 'details'
                          ? `Ticket #${selectedTicket?.ticket_number} - Expense Details`
                          : `Create Bill - Ticket #${selectedTicket?.ticket_number}`}
                      </h2>
                      {modalStep === 'bill' && (
                        <p className="text-blue-100 text-sm mt-1">
                          Total: ${formatCurrency(total)}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 rounded-full hover:bg-white/20 transition-colors"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                {/* Enhanced Step Indicator */}
                <div className="mt-6">
                  <div className="flex items-center">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${modalStep === 'details'
                      ? 'bg-white text-blue-600'
                      : 'bg-white/30 text-white'
                      }`}>
                      <span className="font-medium">1</span>
                    </div>
                    <div className={`flex-1 h-1 mx-2 rounded-full ${modalStep === 'details' ? 'bg-white/50' : 'bg-white'
                      }`}></div>
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${modalStep === 'bill'
                      ? 'bg-white text-blue-600'
                      : 'bg-white/30 text-white'
                      }`}>
                      <span className="font-medium">2</span>
                    </div>
                  </div>
                  <div className="flex justify-between mt-2 px-1">
                    <span className={`text-xs font-medium ${modalStep === 'details' ? 'text-white' : 'text-white/70'
                      }`}>Details</span>
                    <span className={`text-xs font-medium ${modalStep === 'bill' ? 'text-white' : 'text-white/70'
                      }`}>Bill</span>
                  </div>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6 max-h-[70vh] overflow-y-auto">
                {modalStep === 'details' ? (
                  <>
                    {/* Loading State */}
                    {modalLoading && (
                      <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
                        <p className="text-gray-600 dark:text-gray-400">Loading expense details...</p>
                      </div>
                    )}

                    {/* Error State */}
                    {!modalLoading && error && (
                      <div className="mt-6 p-4 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/30 dark:to-rose-900/30 text-red-700 dark:text-red-300 rounded-xl text-sm flex items-center">
                        <AlertTriangle className="w-5 h-5 mr-3" />
                        {error}
                      </div>
                    )}

                    {/* Success State - Show Expense Breakdown */}
                    {!modalLoading && !error && costs && selectedTicket && (
                      <div className="space-y-6">
                        {/* Customer & Vehicle Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-5 rounded-xl border border-blue-200 dark:border-blue-800 shadow-sm">
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                              <User className="w-4 h-4 mr-2 text-blue-500" />
                              Customer
                            </h4>
                            <p className="text-gray-700 dark:text-gray-300">{selectedTicket.customer_name}</p>
                          </div>
                          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 p-5 rounded-xl border border-blue-200 dark:border-blue-800 shadow-sm">
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                              <Car className="w-4 h-4 mr-2 text-blue-500" />
                              Vehicle
                            </h4>
                            <p className="text-gray-700 dark:text-gray-300">
                              {selectedTicket.vehicle_make} {selectedTicket.vehicle_model} ({selectedTicket.vehicle_year})
                            </p>
                            {selectedTicket.license_plate && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                License: {selectedTicket.license_plate}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Parts Used */}
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                            <Package className="w-5 h-5 mr-2 text-blue-500" />
                            Parts Used
                          </h4>
                          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                              <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                <div className="col-span-5">Name</div>
                                <div className="col-span-2">Qty</div>
                                <div className="col-span-2">Unit Price</div>
                                <div className="col-span-3">Total</div>
                              </div>
                            </div>
                            <div className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700 max-h-60 overflow-y-auto">
                              {costs.parts.map((part) => (
                                <div key={part.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                  <div className="grid grid-cols-12 gap-4 items-center">
                                    <div className="col-span-5 text-sm font-medium text-gray-900 dark:text-white">{part.name}</div>
                                    <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400">{part.quantity}</div>
                                    <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400">${formatCurrency(part.price)}</div>
                                    <div className="col-span-3 text-sm font-medium text-gray-900 dark:text-white">${formatCurrency(part.quantity * part.price)}</div>
                                  </div>
                                </div>
                              ))}
                              {costs.outsourceParts.map((part, i) => (
                                <div
                                  key={`out-${i}`}
                                  className="px-4 py-3 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 hover:from-orange-100 hover:to-amber-100 dark:hover:from-orange-900/30 dark:hover:to-amber-900/30 transition-colors"
                                >
                                  <div className="grid grid-cols-12 gap-4 items-center">
                                    <div className="col-span-5 text-sm font-medium text-gray-900 dark:text-white">[Out] {part.name}</div>
                                    <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400">{part.quantity}</div>
                                    <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400">${formatCurrency(part.price)}</div>
                                    <div className="col-span-3 text-sm font-medium text-gray-900 dark:text-white">${formatCurrency(part.quantity * part.price)}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Labor Charges */}
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                            <Wrench className="w-5 h-5 mr-2 text-blue-500" />
                            Labor Charges
                          </h4>
                          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-xl p-5 space-y-4 border border-gray-200 dark:border-gray-700 shadow-sm">
                            {costs.outsourceLabor.map((l, i) => (
                              <div
                                key={i}
                                className="flex justify-between items-center bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800"
                              >
                                <div>
                                  <span className="text-gray-700 dark:text-gray-300">Outsourced: </span>
                                  <span className="font-medium text-gray-900 dark:text-white">{l.mechanic_name}</span>
                                </div>
                                <span className="font-semibold text-gray-900 dark:text-white">${formatCurrency(l.payment)}</span>
                              </div>
                            ))}
                            {costs.outsourceLabor.length === 0 && (
                              <div className="text-center py-4">
                                <div className="inline-flex items-center justify-center p-3 rounded-full bg-gray-100 dark:bg-gray-800 mb-2">
                                  <Info className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                                </div>
                                <p className="text-gray-500 dark:text-gray-400">No outsourced labor charges.</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Total Expense Summary */}
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-200 dark:border-blue-800 shadow-sm">
                          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center">
                            <DollarSign className="w-5 h-5 mr-2 text-blue-500" />
                            Total Expenses
                          </h4>
                          <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Parts Total:</span>
                              <span className="font-medium text-gray-900 dark:text-white">
                                ${formatCurrency(partsTotal + outsourcedPartsTotal)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Labor Total:</span>
                              <span className="font-medium text-gray-900 dark:text-white">
                                ${formatCurrency(outsourcedLaborTotal)}
                              </span>
                            </div>
                            <div className="flex justify-between text-base font-bold pt-3 border-t border-gray-200 dark:border-gray-700">
                              <span>Total Expenses:</span>
                              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                                ${formatCurrency(partsTotal + outsourcedPartsTotal + outsourcedLaborTotal)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                      <button
                        onClick={() => setIsModalOpen(false)}
                        className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl transition-colors font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => setModalStep('bill')}
                        disabled={modalLoading}
                        className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 disabled:from-blue-400 disabled:to-indigo-500 text-white rounded-xl transition-all duration-300 flex items-center font-medium shadow-md hover:shadow-lg"
                      >
                        Next: Generate Bill
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </button>
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleSubmitBill} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Labor Cost */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Labor Cost ($) *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="number"
                            name="laborCost"
                            value={billForm.laborCost}
                            onChange={handleChange}
                            step="0.01"
                            min="0"
                            required
                            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                            placeholder="e.g. 150.00"
                          />
                        </div>
                      </div>

                      {/* Discount */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Discount ($)
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="number"
                            name="discount"
                            value={billForm.discount}
                            onChange={handleChange}
                            step="0.01"
                            min="0"
                            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                            placeholder="e.g. 25.00"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Parts Summary */}
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                        <Package className="w-5 h-5 mr-2 text-blue-500" />
                        Parts Used
                      </h4>
                      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                        <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                          <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            <div className="col-span-5">Name</div>
                            <div className="col-span-2">Qty</div>
                            <div className="col-span-2">Unit Price</div>
                            <div className="col-span-3">Total</div>
                          </div>
                        </div>
                        <div className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700 max-h-60 overflow-y-auto">
                          {costs?.parts.map((part) => (
                            <div key={part.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                              <div className="grid grid-cols-12 gap-4 items-center">
                                <div className="col-span-5 text-sm font-medium text-gray-900 dark:text-white">{part.name}</div>
                                <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400">{part.quantity}</div>
                                <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400">${formatCurrency(part.price)}</div>
                                <div className="col-span-3 text-sm font-medium text-gray-900 dark:text-white">${formatCurrency(part.quantity * part.price)}</div>
                              </div>
                            </div>
                          ))}
                          {costs?.outsourceParts.map((part, i) => (
                            <div
                              key={`out-${i}`}
                              className="px-4 py-3 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 hover:from-orange-100 hover:to-amber-100 dark:hover:from-orange-900/30 dark:hover:to-amber-900/30 transition-colors"
                            >
                              <div className="grid grid-cols-12 gap-4 items-center">
                                <div className="col-span-5 text-sm font-medium text-gray-900 dark:text-white">[Out] {part.name}</div>
                                <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400">{part.quantity}</div>
                                <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400">${formatCurrency(part.price)}</div>
                                <div className="col-span-3 text-sm font-medium text-gray-900 dark:text-white">${formatCurrency(part.quantity * part.price)}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Labor Summary */}
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                        <Wrench className="w-5 h-5 mr-2 text-blue-500" />
                        Labor Charges
                      </h4>
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-xl p-5 space-y-4 border border-gray-200 dark:border-gray-700 shadow-sm">
                        <div className="flex justify-between items-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                          <span className="text-gray-700 dark:text-gray-300">In-house Labor:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">${formatCurrency(laborCost)}</span>
                        </div>
                        {costs?.outsourceLabor.map((l, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800"
                          >
                            <div>
                              <span className="text-gray-700 dark:text-gray-300">Outsourced: </span>
                              <span className="font-medium text-gray-900 dark:text-white">{l.mechanic_name}</span>
                            </div>
                            <span className="font-semibold text-gray-900 dark:text-white">${formatCurrency(l.payment)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bill Summary */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-200 dark:border-blue-800 shadow-sm">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center">
                        <DollarSign className="w-5 h-5 mr-2 text-blue-500" />
                        Bill Summary
                      </h4>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Internal Parts:</span>
                              <span className="font-medium text-gray-900 dark:text-white">${formatCurrency(partsTotal)}</span>
                            </div>
                          </div>
                          <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Outsourced Parts:</span>
                              <span className="font-medium text-gray-900 dark:text-white">${formatCurrency(outsourcedPartsTotal)}</span>
                            </div>
                          </div>
                          <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">In-house Labor:</span>
                              <span className="font-medium text-gray-900 dark:text-white">${formatCurrency(laborCost)}</span>
                            </div>
                          </div>
                          <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Outsourced Labor:</span>
                              <span className="font-medium text-gray-900 dark:text-white">${formatCurrency(outsourcedLaborTotal)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                          <div className="flex justify-between text-sm font-semibold">
                            <span>Subtotal:</span>
                            <span>${formatCurrency(subtotal)}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Tax (15%)</span>
                              <span className="font-medium text-gray-900 dark:text-white">${formatCurrency(tax)}</span>
                            </div>
                          </div>
                          <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Discount:</span>
                              <span className="font-medium text-red-600 dark:text-red-400">-${formatCurrency(discount)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 p-4 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl border-t-4 border-blue-500 shadow-lg">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Amount</p>
                              <p className="text-2xl font-bold text-gray-900 dark:text-white">${formatCurrency(total)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Discount</p>
                              <p className="text-xl font-semibold text-gray-900 dark:text-white">${formatCurrency(discount)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Notes (Optional)
                      </label>
                      <textarea
                        name="notes"
                        value={billForm.notes}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm"
                        placeholder="Any additional notes for the customer..."
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <button
                        type="button"
                        onClick={() => setModalStep('details')}
                        className="px-5 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl transition-colors font-medium flex items-center"
                      >
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        Back to Details
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-5 py-3 bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white rounded-xl transition-all duration-300 flex-1 flex items-center justify-center font-medium shadow-md hover:shadow-lg"
                      >
                        {submitting ? (
                          <>
                            <Loader className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Generate Bill
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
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
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out forwards;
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

export default BillingScreen;