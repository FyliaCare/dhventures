import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';

interface Customer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  roles: string[];
  kycStatus: 'not_submitted' | 'pending' | 'approved' | 'rejected';
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLoginAt: string;
  createdAt: string;
  updatedAt: string;
  orders?: any[];
  addresses?: any[];
}

interface Statistics {
  totalCustomers: number;
  verifiedCustomers: number;
  kycApproved: number;
  activeThisMonth: number;
  newThisWeek: number;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    totalCustomers: 0,
    verifiedCustomers: 0,
    kycApproved: 0,
    activeThisMonth: 0,
    newThisWeek: 0,
  });
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterKYC, setFilterKYC] = useState('all');
  const [filterVerified, setFilterVerified] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showKYCModal, setShowKYCModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchCustomers();
    calculateStatistics();
  }, [currentPage, filterRole, filterKYC, filterVerified]);

  useEffect(() => {
    applyFilters();
  }, [customers, search]);

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        ...(filterRole !== 'all' && { role: filterRole }),
        ...(filterKYC !== 'all' && { kycStatus: filterKYC }),
        ...(filterVerified !== 'all' && { isEmailVerified: filterVerified }),
      });
      
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setCustomers(response.data.users || response.data);
      setTotalPages(response.data.totalPages || 1);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching customers:', error);
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    const total = customers.length;
    const verified = customers.filter(c => c.isEmailVerified).length;
    const kycApproved = customers.filter(c => c.kycStatus === 'approved').length;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const newThisWeek = customers.filter(c => new Date(c.createdAt) >= weekAgo).length;
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    const activeThisMonth = customers.filter(c => c.lastLoginAt && new Date(c.lastLoginAt) >= monthAgo).length;

    setStatistics({
      totalCustomers: total,
      verifiedCustomers: verified,
      kycApproved,
      activeThisMonth,
      newThisWeek,
    });
  };

  const applyFilters = () => {
    let filtered = [...customers];
    
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(customer => 
        customer.email.toLowerCase().includes(searchLower) ||
        customer.firstName?.toLowerCase().includes(searchLower) ||
        customer.lastName?.toLowerCase().includes(searchLower) ||
        customer.phone?.toLowerCase().includes(searchLower)
      );
    }
    
    setFilteredCustomers(filtered);
  };

  const handleViewDetails = async (customer: Customer) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${customer.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedCustomer(response.data);
      setShowDetailsModal(true);
    } catch (error) {
      alert('Error fetching customer details');
    }
  };

  const handleKYCUpdate = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowKYCModal(true);
  };

  const handleVerifyEmail = async (customerId: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/users/${customerId}/verify-email`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCustomers();
    } catch (error) {
      alert('Error verifying email');
    }
  };

  const getKYCColor = (status: string) => {
    const colors: Record<string, string> = {
      not_submitted: 'bg-gray-100 text-gray-800 border-gray-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getRoleBadgeColor = (roles: string[]) => {
    if (roles.includes('admin')) return 'bg-purple-100 text-purple-800 border-purple-200';
    if (roles.includes('supplier')) return 'bg-blue-100 text-blue-800 border-blue-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <ManagementLayout>
      <Head><title>Customers Management | Afri-Mall Admin</title></Head>
      <div className="p-8 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Customers Management</h1>
            <p className="text-gray-600">Manage customer accounts and relationships</p>
          </div>
          <button 
            onClick={fetchCustomers} 
            className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-blue-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Total Customers</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.totalCustomers.toLocaleString()}</p>
          </div>
          
          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-green-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Verified</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.verifiedCustomers.toLocaleString()}</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-purple-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">KYC Approved</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.kycApproved.toLocaleString()}</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-indigo-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Active Month</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.activeThisMonth.toLocaleString()}</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">New This Week</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.newThisWeek.toLocaleString()}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border-2 border-gray-100 rounded-2xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input 
                  type="text" 
                  placeholder="Search customers by name, email, phone..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
                />
              </div>
            </div>
            <select 
              value={filterRole} 
              onChange={(e) => setFilterRole(e.target.value)} 
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium"
            >
              <option value="all">All Roles</option>
              <option value="customer">👤 Customer</option>
              <option value="supplier">🏪 Supplier</option>
              <option value="admin">👑 Admin</option>
            </select>
            <select 
              value={filterKYC} 
              onChange={(e) => setFilterKYC(e.target.value)} 
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium"
            >
              <option value="all">All KYC Status</option>
              <option value="not_submitted">⚪ Not Submitted</option>
              <option value="pending">🟡 Pending</option>
              <option value="approved">🟢 Approved</option>
              <option value="rejected">🔴 Rejected</option>
            </select>
            <button 
              onClick={() => { setSearch(''); setFilterRole('all'); setFilterKYC('all'); setFilterVerified('all'); }} 
              className="px-4 py-3 text-gray-700 font-semibold border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Customers Table */}
        <div className="bg-white border-2 border-gray-100 rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">KYC Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Verification</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                        <p className="text-gray-600 font-medium">Loading customers...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                          </svg>
                        </div>
                        <p className="text-gray-900 font-semibold text-lg mb-1">No customers found</p>
                        <p className="text-gray-500">Try adjusting your filters</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map(customer => (
                    <tr key={customer.id} className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 transition-all duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                            {(customer.firstName?.[0] || customer.email[0]).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-gray-900">
                              {customer.firstName && customer.lastName ? `${customer.firstName} ${customer.lastName}` : 'N/A'}
                            </div>
                            <div className="text-xs text-gray-500">{customer.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{customer.phone || 'No phone'}</div>
                        {customer.lastLoginAt && (
                          <div className="text-xs text-gray-500">Last login: {formatDate(customer.lastLoginAt)}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-1.5 text-xs font-bold rounded-lg border-2 ${getRoleBadgeColor(customer.roles)}`}>
                          {customer.roles[0]?.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-1.5 text-xs font-bold rounded-lg border-2 ${getKYCColor(customer.kycStatus)}`}>
                          {customer.kycStatus.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2">
                          {customer.isEmailVerified ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-lg">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              Email
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-lg">
                              ✕ Email
                            </span>
                          )}
                          {customer.isPhoneVerified && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-lg">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              Phone
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {formatDate(customer.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button 
                          onClick={() => handleViewDetails(customer)} 
                          className="text-blue-600 hover:text-blue-900 font-semibold hover:underline"
                        >
                          View
                        </button>
                        <button 
                          onClick={() => handleKYCUpdate(customer)} 
                          className="text-purple-600 hover:text-purple-900 font-semibold hover:underline"
                        >
                          KYC
                        </button>
                        {!customer.isEmailVerified && (
                          <button 
                            onClick={() => handleVerifyEmail(customer.id)} 
                            className="text-green-600 hover:text-green-900 font-semibold hover:underline"
                          >
                            Verify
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
                Page {currentPage} of {totalPages}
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

      {/* Customer Details Modal */}
      {showDetailsModal && selectedCustomer && (
        <CustomerDetailsModal customer={selectedCustomer} onClose={() => { setShowDetailsModal(false); setSelectedCustomer(null); }} />
      )}

      {/* KYC Update Modal */}
      {showKYCModal && selectedCustomer && (
        <KYCUpdateModal customer={selectedCustomer} onClose={() => { setShowKYCModal(false); setSelectedCustomer(null); }} onUpdate={fetchCustomers} />
      )}
    </ManagementLayout>
  );
}

function CustomerDetailsModal({ customer, onClose }: { customer: Customer; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto pt-8 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold mb-1">Customer Details</h2>
              <p className="text-blue-100">{customer.email}</p>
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
          {/* Personal Info */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Personal Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">First Name</p>
                <p className="text-sm font-medium text-gray-900">{customer.firstName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Last Name</p>
                <p className="text-sm font-medium text-gray-900">{customer.lastName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Phone</p>
                <p className="text-sm font-medium text-gray-900">{customer.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Role</p>
                <p className="text-sm font-medium text-gray-900">{customer.roles.join(', ')}</p>
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Account Status
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">KYC Status</p>
                <p className="text-sm font-bold text-gray-900">{customer.kycStatus.replace('_', ' ').toUpperCase()}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Email Verified</p>
                <p className="text-sm font-bold text-gray-900">{customer.isEmailVerified ? '✅ Yes' : '❌ No'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Phone Verified</p>
                <p className="text-sm font-bold text-gray-900">{customer.isPhoneVerified ? '✅ Yes' : '❌ No'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Last Login</p>
                <p className="text-sm font-medium text-gray-900">
                  {customer.lastLoginAt ? new Date(customer.lastLoginAt).toLocaleString() : 'Never'}
                </p>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-2xl p-6 border-2 border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Account Dates
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Created</p>
                <p className="text-sm font-medium text-gray-900">{new Date(customer.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Last Updated</p>
                <p className="text-sm font-medium text-gray-900">{new Date(customer.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-gray-50 border-t-2 border-gray-200 rounded-b-3xl flex justify-end">
          <button 
            onClick={onClose} 
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function KYCUpdateModal({ customer, onClose, onUpdate }: { customer: Customer; onClose: () => void; onUpdate: () => void }) {
  const [kycStatus, setKycStatus] = useState(customer.kycStatus);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/users/${customer.id}/kyc`, 
        { kycStatus, reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      onUpdate();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error updating KYC status');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl transform transition-all">
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold mb-1">Update KYC Status</h2>
              <p className="text-purple-100">{customer.email}</p>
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
          <div>
            <label className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
              KYC Status
            </label>
            <select 
              value={kycStatus} 
              onChange={(e) => setKycStatus(e.target.value as any)} 
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium transition-all"
            >
              <option value="not_submitted">⚪ Not Submitted</option>
              <option value="pending">🟡 Pending Review</option>
              <option value="approved">🟢 Approved</option>
              <option value="rejected">🔴 Rejected</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              Reason / Notes (Optional)
            </label>
            <textarea 
              value={reason} 
              onChange={(e) => setReason(e.target.value)} 
              rows={4} 
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none transition-all" 
              placeholder="Add reason for status change..." 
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
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Updating...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Update KYC
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

