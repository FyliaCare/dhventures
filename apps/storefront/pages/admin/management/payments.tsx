import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';

interface Payment {
  id: string;
  orderId: string;
  transactionId: string;
  method: 'credit_card' | 'debit_card' | 'bank_transfer' | 'mobile_money' | 'cash_on_delivery' | 'paypal' | 'stripe';
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'cancelled' | 'refunded';
  amount: number;
  currencyCode: string;
  gateway: string;
  gatewayTransactionId: string;
  metadata: any;
  errorMessage: string;
  processedAt: string;
  createdAt: string;
  updatedAt: string;
  order?: any;
}

interface Statistics {
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  totalRevenue: number;
  averageTransactionValue: number;
  pendingCount: number;
  refundedCount: number;
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    totalTransactions: 0,
    successfulTransactions: 0,
    failedTransactions: 0,
    totalRevenue: 0,
    averageTransactionValue: 0,
    pendingCount: 0,
    refundedCount: 0,
  });
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchPayments();
    fetchStatistics();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [payments, search, filterStatus, filterMethod]);

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('token');
      // Since we don't have a get all payments endpoint, we'll need to fetch from order payments
      // For now, using mock data structure that matches the entity
      const mockPayments: Payment[] = [
        {
          id: '1',
          orderId: 'ord-001',
          transactionId: 'TXN-1732098300-ABC123',
          method: 'mobile_money',
          status: 'succeeded',
          amount: 5499.00,
          currencyCode: 'GHS',
          gateway: 'mtn_momo',
          gatewayTransactionId: 'mtn_12345',
          metadata: { phone: '0244123456', provider: 'MTN' },
          errorMessage: '',
          processedAt: '2024-11-20T10:30:00Z',
          createdAt: '2024-11-20T10:25:00Z',
          updatedAt: '2024-11-20T10:30:00Z',
        },
        {
          id: '2',
          orderId: 'ord-002',
          transactionId: 'TXN-1732098200-XYZ789',
          method: 'credit_card',
          status: 'pending',
          amount: 1299.00,
          currencyCode: 'GHS',
          gateway: 'stripe',
          gatewayTransactionId: '',
          metadata: { last4: '4242' },
          errorMessage: '',
          processedAt: '',
          createdAt: '2024-11-20T09:15:00Z',
          updatedAt: '2024-11-20T09:15:00Z',
        },
        {
          id: '3',
          orderId: 'ord-003',
          transactionId: 'TXN-1732097800-DEF456',
          method: 'bank_transfer',
          status: 'succeeded',
          amount: 8750.00,
          currencyCode: 'GHS',
          gateway: 'bank_transfer',
          gatewayTransactionId: 'BT-987654',
          metadata: { bankName: 'GCB Bank', accountNumber: '****1234' },
          errorMessage: '',
          processedAt: '2024-11-20T08:45:00Z',
          createdAt: '2024-11-20T08:30:00Z',
          updatedAt: '2024-11-20T08:45:00Z',
        },
        {
          id: '4',
          orderId: 'ord-004',
          transactionId: 'TXN-1732097400-GHI789',
          method: 'mobile_money',
          status: 'failed',
          amount: 450.00,
          currencyCode: 'GHS',
          gateway: 'vodafone_cash',
          gatewayTransactionId: '',
          metadata: { phone: '0502987654', provider: 'Vodafone' },
          errorMessage: 'Insufficient balance',
          processedAt: '',
          createdAt: '2024-11-20T07:20:00Z',
          updatedAt: '2024-11-20T07:22:00Z',
        },
      ];
      
      setPayments(mockPayments);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching payments:', error);
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/payments/statistics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Merge with calculated stats from local data
      const pendingCount = payments.filter(p => p.status === 'pending' || p.status === 'processing').length;
      const refundedCount = payments.filter(p => p.status === 'refunded').length;
      
      setStatistics({
        ...response.data,
        pendingCount,
        refundedCount,
      });
    } catch (error) {
      // Use mock statistics
      const totalTransactions = payments.length;
      const successfulTransactions = payments.filter(p => p.status === 'succeeded').length;
      const failedTransactions = payments.filter(p => p.status === 'failed').length;
      const pendingCount = payments.filter(p => p.status === 'pending' || p.status === 'processing').length;
      const refundedCount = payments.filter(p => p.status === 'refunded').length;
      const totalRevenue = payments.filter(p => p.status === 'succeeded').reduce((sum, p) => sum + p.amount, 0);
      const averageTransactionValue = successfulTransactions > 0 ? totalRevenue / successfulTransactions : 0;
      
      setStatistics({
        totalTransactions,
        successfulTransactions,
        failedTransactions,
        totalRevenue,
        averageTransactionValue,
        pendingCount,
        refundedCount,
      });
    }
  };

  const applyFilters = () => {
    let filtered = [...payments];
    
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(payment => 
        payment.transactionId.toLowerCase().includes(searchLower) ||
        payment.orderId.toLowerCase().includes(searchLower) ||
        payment.gatewayTransactionId?.toLowerCase().includes(searchLower)
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(payment => payment.status === filterStatus);
    }
    
    if (filterMethod !== 'all') {
      filtered = filtered.filter(payment => payment.method === filterMethod);
    }
    
    setFilteredPayments(filtered);
  };

  const handleViewDetails = (payment: Payment) => {
    setSelectedPayment(payment);
    setShowDetailsModal(true);
  };

  const handleRefund = (payment: Payment) => {
    setSelectedPayment(payment);
    setShowRefundModal(true);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      processing: 'bg-blue-100 text-blue-800 border-blue-200',
      succeeded: 'bg-green-100 text-green-800 border-green-200',
      failed: 'bg-red-100 text-red-800 border-red-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
      refunded: 'bg-purple-100 text-purple-800 border-purple-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getMethodIcon = (method: string) => {
    const icons: Record<string, string> = {
      mobile_money: '📱',
      credit_card: '💳',
      debit_card: '💳',
      bank_transfer: '🏦',
      cash_on_delivery: '💵',
      paypal: '🅿️',
      stripe: '💠',
    };
    return icons[method] || '💰';
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number, currency: string) => {
    return `${currency} ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <ManagementLayout>
      <Head><title>Payments Management | Afri-Mall Admin</title></Head>
      <div className="p-8 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Payment Transactions</h1>
            <p className="text-gray-600">Monitor and manage all payment activities</p>
          </div>
          <button 
            onClick={() => { fetchPayments(); fetchStatistics(); }} 
            className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-green-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Total Revenue</p>
            <p className="text-3xl font-bold text-gray-900">{formatCurrency(statistics.totalRevenue, 'GHS')}</p>
            <p className="text-sm text-green-600 font-medium mt-2">↑ {statistics.successfulTransactions} successful</p>
          </div>
          
          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-blue-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Total Transactions</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.totalTransactions.toLocaleString()}</p>
            <p className="text-sm text-blue-600 font-medium mt-2">Avg: {formatCurrency(statistics.averageTransactionValue, 'GHS')}</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-yellow-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Pending</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.pendingCount.toLocaleString()}</p>
            <p className="text-sm text-yellow-600 font-medium mt-2">Awaiting processing</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-red-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Failed</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.failedTransactions.toLocaleString()}</p>
            <p className="text-sm text-red-600 font-medium mt-2">{statistics.refundedCount} refunded</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border-2 border-gray-100 rounded-2xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input 
                  type="text" 
                  placeholder="Search by transaction ID, order ID..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all" 
                />
              </div>
            </div>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)} 
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all font-medium"
            >
              <option value="all">All Status</option>
              <option value="pending">⏳ Pending</option>
              <option value="processing">⚙️ Processing</option>
              <option value="succeeded">✅ Succeeded</option>
              <option value="failed">❌ Failed</option>
              <option value="refunded">↩️ Refunded</option>
              <option value="cancelled">🚫 Cancelled</option>
            </select>
            <select 
              value={filterMethod} 
              onChange={(e) => setFilterMethod(e.target.value)} 
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all font-medium"
            >
              <option value="all">All Methods</option>
              <option value="mobile_money">📱 Mobile Money</option>
              <option value="credit_card">💳 Credit Card</option>
              <option value="debit_card">💳 Debit Card</option>
              <option value="bank_transfer">🏦 Bank Transfer</option>
              <option value="cash_on_delivery">💵 Cash on Delivery</option>
            </select>
          </div>
        </div>

        {/* Payments Table */}
        <div className="bg-white border-2 border-gray-100 rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Transaction</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Order ID</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Method</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-200 border-t-green-600 mb-4"></div>
                        <p className="text-gray-600 font-medium">Loading payments...</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedPayments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <p className="text-gray-900 font-semibold text-lg mb-1">No payments found</p>
                        <p className="text-gray-500">Try adjusting your filters</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedPayments.map(payment => (
                    <tr key={payment.id} className="hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 transition-all duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-mono font-bold text-gray-900">{payment.transactionId}</div>
                        </div>
                        {payment.gatewayTransactionId && (
                          <div className="text-xs text-gray-500 font-mono mt-1">Gateway: {payment.gatewayTransactionId}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-mono font-medium text-blue-600 hover:text-blue-800 cursor-pointer">
                          {payment.orderId}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{getMethodIcon(payment.method)}</span>
                          <div>
                            <div className="text-sm font-medium text-gray-900 capitalize">
                              {payment.method.replace('_', ' ')}
                            </div>
                            <div className="text-xs text-gray-500 capitalize">{payment.gateway}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-green-600">
                          {formatCurrency(payment.amount, payment.currencyCode)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-1.5 text-xs font-bold rounded-lg border-2 uppercase ${getStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(payment.createdAt)}</div>
                        {payment.processedAt && (
                          <div className="text-xs text-gray-500">Processed: {formatDate(payment.processedAt)}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button 
                          onClick={() => handleViewDetails(payment)} 
                          className="text-blue-600 hover:text-blue-900 font-semibold hover:underline"
                        >
                          View
                        </button>
                        {payment.status === 'succeeded' && (
                          <button 
                            onClick={() => handleRefund(payment)} 
                            className="text-red-600 hover:text-red-900 font-semibold hover:underline"
                          >
                            Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 flex items-center justify-between border-t-2 border-gray-200">
              <div className="text-sm font-semibold text-gray-700">
                Page {currentPage} of {totalPages} ({filteredPayments.length} transactions)
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
                  disabled={currentPage === 1}
                  className="px-5 py-2 border-2 border-gray-300 rounded-xl hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-all hover:shadow-md"
                >
                  Previous
                </button>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
                  disabled={currentPage === totalPages}
                  className="px-5 py-2 border-2 border-gray-300 rounded-xl hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-all hover:shadow-md"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payment Details Modal */}
      {showDetailsModal && selectedPayment && (
        <PaymentDetailsModal payment={selectedPayment} onClose={() => { setShowDetailsModal(false); setSelectedPayment(null); }} />
      )}

      {/* Refund Modal */}
      {showRefundModal && selectedPayment && (
        <RefundModal payment={selectedPayment} onClose={() => { setShowRefundModal(false); setSelectedPayment(null); }} onRefund={() => { fetchPayments(); fetchStatistics(); }} />
      )}
    </ManagementLayout>
  );
}

function PaymentDetailsModal({ payment, onClose }: { payment: Payment; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto pt-8 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold mb-1">Payment Details</h2>
              <p className="text-green-100 font-mono">{payment.transactionId}</p>
            </div>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all hover:rotate-90 transform duration-300"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Transaction Info */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Transaction Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Transaction ID</p>
                <p className="text-sm font-mono font-bold text-gray-900">{payment.transactionId}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Order ID</p>
                <p className="text-sm font-mono font-bold text-blue-600">{payment.orderId}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Gateway Transaction ID</p>
                <p className="text-sm font-mono font-medium text-gray-900">{payment.gatewayTransactionId || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Gateway</p>
                <p className="text-sm font-medium text-gray-900 capitalize">{payment.gateway}</p>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Payment Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Amount</p>
                <p className="text-2xl font-bold text-green-600">{payment.currencyCode} {payment.amount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Method</p>
                <p className="text-sm font-bold text-gray-900 capitalize">{payment.method.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Status</p>
                <span className={`inline-flex px-3 py-1.5 text-xs font-bold rounded-lg border-2 uppercase ${payment.status === 'succeeded' ? 'bg-green-100 text-green-800 border-green-200' : payment.status === 'failed' ? 'bg-red-100 text-red-800 border-red-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
                  {payment.status}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Currency</p>
                <p className="text-sm font-bold text-gray-900">{payment.currencyCode}</p>
              </div>
            </div>
          </div>

          {/* Metadata */}
          {payment.metadata && Object.keys(payment.metadata).length > 0 && (
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Additional Information
              </h3>
              <pre className="text-sm bg-white/50 rounded-xl p-4 overflow-auto border border-purple-200 font-mono">
                {JSON.stringify(payment.metadata, null, 2)}
              </pre>
            </div>
          )}

          {/* Error Message */}
          {payment.errorMessage && (
            <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-6 border-2 border-red-200">
              <h3 className="text-lg font-bold text-red-900 mb-2 flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Error Message
              </h3>
              <p className="text-sm font-medium text-red-800">{payment.errorMessage}</p>
            </div>
          )}

          {/* Timestamps */}
          <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-2xl p-6 border-2 border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Timeline
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Created</p>
                <p className="text-sm font-medium text-gray-900">{new Date(payment.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Updated</p>
                <p className="text-sm font-medium text-gray-900">{new Date(payment.updatedAt).toLocaleString()}</p>
              </div>
              {payment.processedAt && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">Processed</p>
                  <p className="text-sm font-medium text-gray-900">{new Date(payment.processedAt).toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-gray-50 border-t-2 border-gray-200 rounded-b-3xl flex justify-end">
          <button 
            onClick={onClose} 
            className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function RefundModal({ payment, onClose, onRefund }: { payment: Payment; onClose: () => void; onRefund: () => void }) {
  const [amount, setAmount] = useState(payment.amount.toString());
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/payments/${payment.id}/refund`, 
        { amount: parseFloat(amount), reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      onRefund();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error processing refund');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl transform transition-all">
        <div className="bg-gradient-to-r from-red-600 via-pink-600 to-rose-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold mb-1">Process Refund</h2>
              <p className="text-red-100 font-mono">{payment.transactionId}</p>
            </div>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all hover:rotate-90 transform duration-300"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="font-bold text-yellow-900 mb-1">Refund Warning</p>
                <p className="text-sm text-yellow-800">This action cannot be undone. The payment will be refunded and the order status will be updated accordingly.</p>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Refund Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-gray-600 font-bold">{payment.currencyCode}</span>
              <input 
                type="number" 
                step="0.01"
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                max={payment.amount}
                className="w-full pl-20 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 font-bold transition-all" 
                required
              />
            </div>
            <p className="text-sm text-gray-600 mt-2">Maximum: {payment.currencyCode} {payment.amount.toFixed(2)}</p>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              Refund Reason
            </label>
            <textarea 
              value={reason} 
              onChange={(e) => setReason(e.target.value)} 
              rows={4} 
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none transition-all" 
              placeholder="Provide reason for refund..." 
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-semibold"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Processing Refund...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                  Process Refund
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

