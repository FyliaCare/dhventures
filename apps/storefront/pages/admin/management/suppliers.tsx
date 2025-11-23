import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';

interface Supplier {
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
  preferences?: Record<string, any>;
  // Extended supplier info (from metadata or preferences)
  companyName?: string;
  businessRegistration?: string;
  taxId?: string;
  supplierRating?: number;
  totalProducts?: number;
  totalOrders?: number;
  addresses?: any[];
}

interface Statistics {
  totalSuppliers: number;
  activeSuppliers: number;
  kycApproved: number;
  kycPending: number;
  averageRating: number;
  totalProducts: number;
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    totalSuppliers: 0,
    activeSuppliers: 0,
    kycApproved: 0,
    kycPending: 0,
    averageRating: 0,
    totalProducts: 0,
  });
  const [search, setSearch] = useState('');
  const [filterKYC, setFilterKYC] = useState('all');
  const [filterVerified, setFilterVerified] = useState('all');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12; // 4x3 grid

  useEffect(() => {
    fetchSuppliers();
  }, []);

  useEffect(() => {
    applyFilters();
    calculateStatistics();
  }, [suppliers, search, filterKYC, filterVerified]);

  const fetchSuppliers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users?role=supplier`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const suppliersData = response.data.users || response.data || [];
      setSuppliers(suppliersData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      // Use mock data
      const mockSuppliers: Supplier[] = [
        {
          id: '1',
          email: 'david@techsupplies.com',
          firstName: 'David',
          lastName: 'Mensah',
          phone: '+233 20 123 4567',
          roles: ['supplier'],
          kycStatus: 'approved',
          isEmailVerified: true,
          isPhoneVerified: true,
          lastLoginAt: '2024-11-20T08:30:00Z',
          createdAt: '2024-01-15T08:00:00Z',
          updatedAt: '2024-11-20T08:30:00Z',
          companyName: 'Tech Supplies Ltd',
          businessRegistration: 'REG-2024-001',
          taxId: 'TAX-GH-12345',
          supplierRating: 4.8,
          totalProducts: 156,
          totalOrders: 1234,
        },
        {
          id: '2',
          email: 'ama@fashionhub.com',
          firstName: 'Ama',
          lastName: 'Asare',
          phone: '+233 20 234 5678',
          roles: ['supplier'],
          kycStatus: 'approved',
          isEmailVerified: true,
          isPhoneVerified: false,
          lastLoginAt: '2024-11-19T14:20:00Z',
          createdAt: '2024-02-10T08:00:00Z',
          updatedAt: '2024-11-19T14:20:00Z',
          companyName: 'Fashion Hub Ghana',
          businessRegistration: 'REG-2024-002',
          taxId: 'TAX-GH-67890',
          supplierRating: 4.5,
          totalProducts: 234,
          totalOrders: 892,
        },
        {
          id: '3',
          email: 'kwame@electronics.com',
          firstName: 'Kwame',
          lastName: 'Osei',
          phone: '+233 24 345 6789',
          roles: ['supplier'],
          kycStatus: 'pending',
          isEmailVerified: true,
          isPhoneVerified: true,
          lastLoginAt: '2024-11-20T09:15:00Z',
          createdAt: '2024-03-05T08:00:00Z',
          updatedAt: '2024-11-20T09:15:00Z',
          companyName: 'Electronics Plus',
          businessRegistration: 'REG-2024-003',
          supplierRating: 4.2,
          totalProducts: 89,
          totalOrders: 345,
        },
      ];
      setSuppliers(mockSuppliers);
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    const filtered = filteredSuppliers.length > 0 ? filteredSuppliers : suppliers;
    const total = filtered.length;
    const active = filtered.filter(s => s.lastLoginAt && new Date(s.lastLoginAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length;
    const kycApproved = filtered.filter(s => s.kycStatus === 'approved').length;
    const kycPending = filtered.filter(s => s.kycStatus === 'pending').length;
    const totalRating = filtered.reduce((sum, s) => sum + (s.supplierRating || 0), 0);
    const averageRating = total > 0 ? totalRating / total : 0;
    const totalProducts = filtered.reduce((sum, s) => sum + (s.totalProducts || 0), 0);
    
    setStatistics({
      totalSuppliers: total,
      activeSuppliers: active,
      kycApproved,
      kycPending,
      averageRating,
      totalProducts,
    });
  };

  const applyFilters = () => {
    let filtered = [...suppliers];
    
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(supplier => 
        supplier.email.toLowerCase().includes(searchLower) ||
        supplier.firstName?.toLowerCase().includes(searchLower) ||
        supplier.lastName?.toLowerCase().includes(searchLower) ||
        supplier.companyName?.toLowerCase().includes(searchLower) ||
        supplier.phone?.toLowerCase().includes(searchLower)
      );
    }
    
    if (filterKYC !== 'all') {
      filtered = filtered.filter(supplier => supplier.kycStatus === filterKYC);
    }
    
    if (filterVerified !== 'all') {
      if (filterVerified === 'verified') {
        filtered = filtered.filter(supplier => supplier.isEmailVerified && supplier.isPhoneVerified);
      } else if (filterVerified === 'email') {
        filtered = filtered.filter(supplier => supplier.isEmailVerified);
      } else if (filterVerified === 'phone') {
        filtered = filtered.filter(supplier => supplier.isPhoneVerified);
      }
    }
    
    setFilteredSuppliers(filtered);
  };

  const handleViewDetails = async (supplier: Supplier) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${supplier.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedSupplier(response.data);
      setShowDetailsModal(true);
    } catch (error) {
      setSelectedSupplier(supplier);
      setShowDetailsModal(true);
    }
  };

  const handleEditSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setShowEditModal(true);
  };

  const handleManageSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setShowManageModal(true);
  };

  const getKYCColor = (status: string) => {
    const colors: Record<string, string> = {
      not_submitted: 'bg-gray-100 text-gray-800 border-gray-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 4.0) return 'text-blue-600';
    if (rating >= 3.5) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);
  const paginatedSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <ManagementLayout>
      <Head><title>Supplier Management | Afri-Mall Admin</title></Head>
      <div className="p-8 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Supplier Management</h1>
            <p className="text-gray-600">Manage supplier partnerships and relationships</p>
          </div>
          <button 
            onClick={() => setShowOnboardModal(true)}
            className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-xl hover:from-orange-700 hover:to-red-700 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Onboard Supplier
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          <div className="lg:col-span-2 group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Total Suppliers</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.totalSuppliers}</p>
            <p className="text-sm text-orange-600 font-medium mt-2">{statistics.activeSuppliers} active last 30 days</p>
          </div>
          
          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-green-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">KYC Approved</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.kycApproved}</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-yellow-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">KYC Pending</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.kycPending}</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-purple-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Avg Rating</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.averageRating.toFixed(1)} ⭐</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-blue-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Total Products</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.totalProducts.toLocaleString()}</p>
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
                  placeholder="Search by name, company, email, phone..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                />
              </div>
            </div>
            <select 
              value={filterKYC} 
              onChange={(e) => setFilterKYC(e.target.value)} 
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
            >
              <option value="all">All KYC Status</option>
              <option value="not_submitted">⚪ Not Submitted</option>
              <option value="pending">🟡 Pending</option>
              <option value="approved">🟢 Approved</option>
              <option value="rejected">🔴 Rejected</option>
            </select>
            <select 
              value={filterVerified} 
              onChange={(e) => setFilterVerified(e.target.value)} 
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
            >
              <option value="all">All Verification</option>
              <option value="verified">✅ Fully Verified</option>
              <option value="email">📧 Email Only</option>
              <option value="phone">📱 Phone Only</option>
            </select>
          </div>
        </div>

        {/* Suppliers Grid */}
        <div className="mb-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-200 border-t-orange-600 mb-4"></div>
              <p className="text-gray-600 font-medium">Loading suppliers...</p>
            </div>
          ) : paginatedSuppliers.length === 0 ? (
            <div className="bg-white border-2 border-gray-100 rounded-2xl p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <p className="text-gray-900 font-semibold text-xl mb-2">No suppliers found</p>
              <p className="text-gray-500 mb-6">Try adjusting your filters or onboard a new supplier</p>
              <button 
                onClick={() => setShowOnboardModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all inline-flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Onboard Supplier
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {paginatedSuppliers.map(supplier => (
                <div key={supplier.id} className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-200 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:scale-110 transition-transform">
                      {(supplier.companyName || supplier.firstName || 'S')[0].toUpperCase()}
                    </div>
                    <span className={`inline-flex px-2.5 py-1 text-xs font-bold rounded-lg border-2 uppercase ${getKYCColor(supplier.kycStatus)}`}>
                      {supplier.kycStatus.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-orange-600 transition-colors">
                      {supplier.companyName || `${supplier.firstName} ${supplier.lastName}`}
                    </h3>
                    {supplier.companyName && (
                      <p className="text-sm text-gray-600 font-medium">{supplier.firstName} {supplier.lastName}</p>
                    )}
                    {supplier.businessRegistration && (
                      <p className="text-xs font-mono text-gray-500 mt-1">{supplier.businessRegistration}</p>
                    )}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="text-gray-700 truncate">{supplier.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span className="text-gray-700">{supplier.phone || 'No phone'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    {supplier.isEmailVerified && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-lg">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Email
                      </span>
                    )}
                    {supplier.isPhoneVerified && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-lg">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Phone
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4 pt-4 border-t-2 border-gray-100">
                    <div>
                      <p className="text-xs font-semibold text-gray-600 mb-1">Products</p>
                      <p className="text-lg font-bold text-gray-900">{supplier.totalProducts || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-600 mb-1">Rating</p>
                      <p className={`text-lg font-bold ${getRatingColor(supplier.supplierRating || 0)}`}>
                        {supplier.supplierRating ? `${supplier.supplierRating.toFixed(1)} ⭐` : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleViewDetails(supplier)}
                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all font-semibold shadow-md hover:shadow-lg text-sm transform hover:-translate-y-0.5"
                    >
                      View Details
                    </button>
                    <button 
                      onClick={() => handleEditSupplier(supplier)}
                      className="px-4 py-2.5 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold hover:border-gray-400 text-sm"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white border-2 border-gray-100 rounded-2xl px-6 py-4 flex items-center justify-between shadow-lg">
            <div className="text-sm font-semibold text-gray-700">
              Page {currentPage} of {totalPages} ({filteredSuppliers.length} suppliers)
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

      {/* Supplier Details Modal */}
      {showDetailsModal && selectedSupplier && (
        <SupplierDetailsModal 
          supplier={selectedSupplier} 
          onClose={() => { setShowDetailsModal(false); setSelectedSupplier(null); }} 
          onManage={() => {
            setShowDetailsModal(false);
            setShowManageModal(true);
          }}
        />
      )}

      {/* Onboard Supplier Modal */}
      {showOnboardModal && (
        <OnboardSupplierModal onClose={() => setShowOnboardModal(false)} onSuccess={fetchSuppliers} />
      )}

      {/* Edit Supplier Modal */}
      {showEditModal && selectedSupplier && (
        <EditSupplierModal 
          supplier={selectedSupplier} 
          onClose={() => { setShowEditModal(false); setSelectedSupplier(null); }} 
          onSuccess={fetchSuppliers} 
        />
      )}

      {/* Manage Supplier Modal (KYC, Verification, Status) */}
      {showManageModal && selectedSupplier && (
        <ManageSupplierModal 
          supplier={selectedSupplier} 
          onClose={() => { setShowManageModal(false); setSelectedSupplier(null); }} 
          onSuccess={fetchSuppliers} 
        />
      )}
    </ManagementLayout>
  );
}

function SupplierDetailsModal({ supplier, onClose, onManage }: { supplier: Supplier; onClose: () => void; onManage: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto pt-8 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold mb-1">{supplier.companyName || `${supplier.firstName} ${supplier.lastName}`}</h2>
              <p className="text-orange-100">{supplier.email}</p>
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
          {/* Company Info */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Business Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Company Name</p>
                <p className="text-sm font-bold text-gray-900">{supplier.companyName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Business Registration</p>
                <p className="text-sm font-mono font-bold text-gray-900">{supplier.businessRegistration || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Tax ID</p>
                <p className="text-sm font-mono font-bold text-gray-900">{supplier.taxId || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">KYC Status</p>
                <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-lg border-2 uppercase ${supplier.kycStatus === 'approved' ? 'bg-green-100 text-green-800 border-green-200' : supplier.kycStatus === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                  {supplier.kycStatus.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Person */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Contact Person
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Name</p>
                <p className="text-sm font-bold text-gray-900">{supplier.firstName} {supplier.lastName}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Email</p>
                <p className="text-sm font-medium text-gray-900">{supplier.email}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Phone</p>
                <p className="text-sm font-medium text-gray-900">{supplier.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Verification</p>
                <div className="flex gap-2">
                  {supplier.isEmailVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-lg">✓ Email</span>
                  )}
                  {supplier.isPhoneVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-lg">✓ Phone</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Performance */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Performance Metrics
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{supplier.totalProducts || 0}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{supplier.totalOrders || 0}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Rating</p>
                <p className="text-2xl font-bold text-green-600">
                  {supplier.supplierRating ? `${supplier.supplierRating.toFixed(1)} ⭐` : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-2xl p-6 border-2 border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Activity Timeline
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Joined</p>
                <p className="text-sm font-medium text-gray-900">{new Date(supplier.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Last Login</p>
                <p className="text-sm font-medium text-gray-900">
                  {supplier.lastLoginAt ? new Date(supplier.lastLoginAt).toLocaleString() : 'Never'}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Last Updated</p>
                <p className="text-sm font-medium text-gray-900">{new Date(supplier.updatedAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-gray-50 border-t-2 border-gray-200 rounded-b-3xl flex justify-end gap-3">
          <button 
            onClick={onClose} 
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white transition-all font-semibold"
          >
            Close
          </button>
          <button 
            onClick={onManage}
            className="px-8 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Manage Supplier
          </button>
        </div>
      </div>
    </div>
  );
}

function OnboardSupplierModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Personal Info
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    confirmPassword: '',
    // Company Info
    companyName: '',
    businessRegistration: '',
    taxId: '',
    businessType: 'manufacturer',
    yearEstablished: '',
    website: '',
    // Address Info
    street: '',
    city: '',
    state: '',
    country: 'Ghana',
    postalCode: '',
    // Business Details
    productCategories: [] as string[],
    minimumOrderValue: '',
    paymentTerms: 'net30',
    shippingCapabilities: [] as string[],
    certifications: '',
    // Contact Info
    alternatePhone: '',
    contactPerson: '',
    contactPosition: '',
    bankName: '',
    accountNumber: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const totalSteps = 5;

  const validateStep = (step: number): boolean => {
    const errors: string[] = [];
    
    if (step === 1) {
      if (!formData.email) errors.push('Email is required');
      if (!formData.firstName) errors.push('First name is required');
      if (!formData.lastName) errors.push('Last name is required');
      if (!formData.phone) errors.push('Phone is required');
      if (!formData.password) errors.push('Password is required');
      if (formData.password.length < 8) errors.push('Password must be at least 8 characters');
      if (formData.password !== formData.confirmPassword) errors.push('Passwords do not match');
    } else if (step === 2) {
      if (!formData.companyName) errors.push('Company name is required');
      if (!formData.businessType) errors.push('Business type is required');
    } else if (step === 3) {
      if (!formData.street) errors.push('Street address is required');
      if (!formData.city) errors.push('City is required');
      if (!formData.state) errors.push('State/Region is required');
    }
    
    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(totalSteps, prev + 1));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(1, prev - 1));
    setValidationErrors([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) return;
    
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      
      // Create user with supplier role
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/users`, 
        {
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          password: formData.password,
          roles: ['supplier'],
          preferences: {
            companyName: formData.companyName,
            businessRegistration: formData.businessRegistration,
            taxId: formData.taxId,
            businessType: formData.businessType,
            yearEstablished: formData.yearEstablished,
            website: formData.website,
            productCategories: formData.productCategories,
            minimumOrderValue: formData.minimumOrderValue,
            paymentTerms: formData.paymentTerms,
            shippingCapabilities: formData.shippingCapabilities,
            certifications: formData.certifications,
            alternatePhone: formData.alternatePhone,
            contactPerson: formData.contactPerson,
            contactPosition: formData.contactPosition,
            bankName: formData.bankName,
            accountNumber: formData.accountNumber,
            address: {
              street: formData.street,
              city: formData.city,
              state: formData.state,
              country: formData.country,
              postalCode: formData.postalCode,
            }
          }
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Supplier onboarded successfully! They will receive an email with login details.');
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error onboarding supplier');
      setIsSubmitting(false);
    }
  };

  const toggleArrayItem = (array: string[], item: string) => {
    if (array.includes(item)) {
      return array.filter(i => i !== item);
    }
    return [...array, item];
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold">Onboard New Supplier</h2>
              <p className="text-orange-100 text-sm mt-1">Complete supplier registration - Step {currentStep} of {totalSteps}</p>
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
          
          {/* Progress Bar */}
          <div className="flex items-center gap-2">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div key={idx} className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${idx < currentStep ? 'bg-white w-full' : 'bg-transparent w-0'}`}
                />
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 max-h-[65vh] overflow-y-auto">
          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="font-bold text-red-900 text-sm mb-1">Please fix the following errors:</p>
                  <ul className="list-disc list-inside text-sm text-red-800 space-y-1">
                    {validationErrors.map((error, idx) => (
                      <li key={idx}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Account & Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-200">
                <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Step 1: Account & Personal Information
                </h3>
                <p className="text-sm text-gray-600">Create login credentials and contact person details</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">First Name *</label>
                  <input 
                    type="text" 
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Last Name *</label>
                  <input 
                    type="text" 
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Email Address *</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="supplier@company.com"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Phone Number *</label>
                  <input 
                    type="tel" 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="+233 20 123 4567"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Password *</label>
                  <input 
                    type="password" 
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="Min 8 characters"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Confirm Password *</label>
                  <input 
                    type="password" 
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="Re-enter password"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Company Information */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200">
                <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Step 2: Company Information
                </h3>
                <p className="text-sm text-gray-600">Business registration and company details</p>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Company Name *</label>
                <input 
                  type="text" 
                  value={formData.companyName}
                  onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                  placeholder="Tech Supplies Ltd"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Business Type *</label>
                  <select
                    value={formData.businessType}
                    onChange={(e) => setFormData({...formData, businessType: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  >
                    <option value="manufacturer">Manufacturer</option>
                    <option value="wholesaler">Wholesaler</option>
                    <option value="distributor">Distributor</option>
                    <option value="retailer">Retailer</option>
                    <option value="importer">Importer/Exporter</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Year Established</label>
                  <input 
                    type="number" 
                    value={formData.yearEstablished}
                    onChange={(e) => setFormData({...formData, yearEstablished: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="2020"
                    min="1900"
                    max={new Date().getFullYear()}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Business Registration Number</label>
                  <input 
                    type="text" 
                    value={formData.businessRegistration}
                    onChange={(e) => setFormData({...formData, businessRegistration: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-mono" 
                    placeholder="REG-2024-001"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Tax ID / VAT Number</label>
                  <input 
                    type="text" 
                    value={formData.taxId}
                    onChange={(e) => setFormData({...formData, taxId: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-mono" 
                    placeholder="TAX-GH-12345"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Company Website</label>
                <input 
                  type="url" 
                  value={formData.website}
                  onChange={(e) => setFormData({...formData, website: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                  placeholder="https://www.company.com"
                />
              </div>
            </div>
          )}

          {/* Step 3: Business Address */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200">
                <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Step 3: Business Address
                </h3>
                <p className="text-sm text-gray-600">Primary business location and contact address</p>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Street Address *</label>
                <input 
                  type="text" 
                  value={formData.street}
                  onChange={(e) => setFormData({...formData, street: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                  placeholder="123 Main Street, Building A"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">City *</label>
                  <input 
                    type="text" 
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="Accra"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">State / Region *</label>
                  <input 
                    type="text" 
                    value={formData.state}
                    onChange={(e) => setFormData({...formData, state: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="Greater Accra"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Country</label>
                  <select
                    value={formData.country}
                    onChange={(e) => setFormData({...formData, country: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  >
                    <option value="Ghana">Ghana</option>
                    <option value="Nigeria">Nigeria</option>
                    <option value="Kenya">Kenya</option>
                    <option value="South Africa">South Africa</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Postal Code</label>
                  <input 
                    type="text" 
                    value={formData.postalCode}
                    onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="GA-123-4567"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Business Details & Capabilities */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border-2 border-yellow-200">
                <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Step 4: Business Details & Capabilities
                </h3>
                <p className="text-sm text-gray-600">Products, services, and operational information</p>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Product Categories</label>
                <div className="grid grid-cols-2 gap-3">
                  {['Electronics', 'Fashion', 'Food & Beverages', 'Home & Garden', 'Beauty & Health', 'Sports & Outdoors', 'Automotive', 'Books & Media'].map(category => (
                    <label key={category} className="flex items-center gap-2 p-3 border-2 border-gray-200 rounded-xl hover:border-orange-300 cursor-pointer transition-all">
                      <input 
                        type="checkbox" 
                        checked={formData.productCategories.includes(category)}
                        onChange={() => setFormData({...formData, productCategories: toggleArrayItem(formData.productCategories, category)})}
                        className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm font-medium text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Minimum Order Value (GHS)</label>
                  <input 
                    type="number" 
                    value={formData.minimumOrderValue}
                    onChange={(e) => setFormData({...formData, minimumOrderValue: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="1000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Payment Terms</label>
                  <select
                    value={formData.paymentTerms}
                    onChange={(e) => setFormData({...formData, paymentTerms: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  >
                    <option value="prepaid">Prepaid</option>
                    <option value="net15">Net 15 Days</option>
                    <option value="net30">Net 30 Days</option>
                    <option value="net60">Net 60 Days</option>
                    <option value="custom">Custom Terms</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Shipping Capabilities</label>
                <div className="grid grid-cols-2 gap-3">
                  {['Local Delivery', 'Regional Shipping', 'National Coverage', 'International Shipping', 'Express Delivery', 'Bulk Orders'].map(capability => (
                    <label key={capability} className="flex items-center gap-2 p-3 border-2 border-gray-200 rounded-xl hover:border-orange-300 cursor-pointer transition-all">
                      <input 
                        type="checkbox" 
                        checked={formData.shippingCapabilities.includes(capability)}
                        onChange={() => setFormData({...formData, shippingCapabilities: toggleArrayItem(formData.shippingCapabilities, capability)})}
                        className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm font-medium text-gray-700">{capability}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Certifications & Standards</label>
                <textarea 
                  value={formData.certifications}
                  onChange={(e) => setFormData({...formData, certifications: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all resize-none" 
                  rows={3}
                  placeholder="ISO 9001, FDA Approved, Organic Certification, etc."
                />
              </div>
            </div>
          )}

          {/* Step 5: Additional Contact & Banking */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border-2 border-indigo-200">
                <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  Step 5: Additional Contact & Banking
                </h3>
                <p className="text-sm text-gray-600">Optional additional information for seamless operations</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Alternate Phone</label>
                  <input 
                    type="tel" 
                    value={formData.alternatePhone}
                    onChange={(e) => setFormData({...formData, alternatePhone: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="+233 24 123 4567"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Secondary Contact Person</label>
                  <input 
                    type="text" 
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({...formData, contactPerson: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                    placeholder="Full Name"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Contact Position / Title</label>
                <input 
                  type="text" 
                  value={formData.contactPosition}
                  onChange={(e) => setFormData({...formData, contactPosition: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                  placeholder="Sales Manager, Operations Director, etc."
                />
              </div>

              <div className="border-t-2 border-gray-200 pt-6">
                <h4 className="text-md font-bold text-gray-900 mb-4">Banking Information (Optional)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-2 block">Bank Name</label>
                    <input 
                      type="text" 
                      value={formData.bankName}
                      onChange={(e) => setFormData({...formData, bankName: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" 
                      placeholder="Ghana Commercial Bank"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-2 block">Account Number</label>
                    <input 
                      type="text" 
                      value={formData.accountNumber}
                      onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-mono" 
                      placeholder="1234567890"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="font-bold text-green-900 text-sm mb-1">Almost Done!</p>
                    <p className="text-sm text-green-800">Review your information and click "Complete Onboarding" to create the supplier account. The supplier will receive login credentials via email.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Navigation Footer */}
        <div className="px-8 py-6 bg-gray-50 border-t-2 border-gray-200 rounded-b-3xl flex justify-between items-center">
          <button 
            type="button" 
            onClick={currentStep === 1 ? onClose : handlePrevious}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white transition-all font-semibold flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {currentStep === 1 ? 'Cancel' : 'Previous'}
          </button>

          <div className="text-sm font-semibold text-gray-600">
            Step {currentStep} of {totalSteps}
          </div>

          {currentStep < totalSteps ? (
            <button 
              type="button" 
              onClick={handleNext}
              className="px-8 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              Next Step
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ) : (
            <button 
              type="button" 
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Onboarding...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Complete Onboarding
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function EditSupplierModal({ supplier, onClose, onSuccess }: { supplier: Supplier; onClose: () => void; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    email: supplier.email,
    firstName: supplier.firstName,
    lastName: supplier.lastName,
    phone: supplier.phone || '',
    companyName: supplier.companyName || '',
    businessRegistration: supplier.businessRegistration || '',
    taxId: supplier.taxId || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/users/${supplier.id}`, 
        {
          ...formData,
          preferences: {
            ...(supplier.preferences || {}),
            companyName: formData.companyName,
            businessRegistration: formData.businessRegistration,
            taxId: formData.taxId,
          }
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error updating supplier');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Edit Supplier</h2>
              <p className="text-blue-100 text-sm mt-1">{supplier.companyName || `${supplier.firstName} ${supplier.lastName}`}</p>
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

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">First Name *</label>
              <input 
                type="text" 
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
                required
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Last Name *</label>
              <input 
                type="text" 
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Email *</label>
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
                required
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Phone *</label>
              <input 
                type="tel" 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
                placeholder="+233 20 123 4567"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 mb-2 block">Company Name *</label>
            <input 
              type="text" 
              value={formData.companyName}
              onChange={(e) => setFormData({...formData, companyName: e.target.value})}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
              placeholder="Tech Supplies Ltd"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Business Registration</label>
              <input 
                type="text" 
                value={formData.businessRegistration}
                onChange={(e) => setFormData({...formData, businessRegistration: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono" 
                placeholder="REG-2024-001"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Tax ID</label>
              <input 
                type="text" 
                value={formData.taxId}
                onChange={(e) => setFormData({...formData, taxId: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono" 
                placeholder="TAX-GH-12345"
              />
            </div>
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
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 transform hover:-translate-y-0.5"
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
                  Update Supplier
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ManageSupplierModal({ supplier, onClose, onSuccess }: { supplier: Supplier; onClose: () => void; onSuccess: () => void }) {
  const [kycStatus, setKycStatus] = useState(supplier.kycStatus);
  const [kycReason, setKycReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'kyc' | 'verification' | 'status'>('kyc');

  const handleKYCUpdate = async (newStatus: string) => {
    if (!kycReason && (newStatus === 'rejected' || newStatus === 'approved')) {
      alert('Please provide a reason for this KYC decision');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/users/${supplier.id}/kyc`, 
        { kycStatus: newStatus, reason: kycReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert(`KYC status updated to ${newStatus}`);
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error updating KYC status');
      setIsSubmitting(false);
    }
  };

  const handleVerifyEmail = async () => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/users/${supplier.id}/verify-email`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Email verification sent successfully');
      onSuccess();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error sending email verification');
    }
    setIsSubmitting(false);
  };

  const handleVerifyPhone = async () => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/users/${supplier.id}/verify-phone`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Phone verification sent successfully');
      onSuccess();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error sending phone verification');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Manage Supplier</h2>
              <p className="text-green-100 text-sm mt-1">{supplier.companyName || `${supplier.firstName} ${supplier.lastName}`}</p>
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

        {/* Tabs */}
        <div className="flex border-b-2 border-gray-200 px-8">
          <button
            onClick={() => setActiveTab('kyc')}
            className={`px-6 py-4 font-bold transition-all border-b-4 ${activeTab === 'kyc' ? 'border-green-600 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            KYC Management
          </button>
          <button
            onClick={() => setActiveTab('verification')}
            className={`px-6 py-4 font-bold transition-all border-b-4 ${activeTab === 'verification' ? 'border-green-600 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Verification
          </button>
          <button
            onClick={() => setActiveTab('status')}
            className={`px-6 py-4 font-bold transition-all border-b-4 ${activeTab === 'status' ? 'border-green-600 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Status & Info
          </button>
        </div>

        <div className="p-8 max-h-[60vh] overflow-y-auto">
          {/* KYC Tab */}
          {activeTab === 'kyc' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border-2 border-yellow-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Current KYC Status
                </h3>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex px-4 py-2 text-sm font-bold rounded-xl border-2 uppercase ${supplier.kycStatus === 'approved' ? 'bg-green-100 text-green-800 border-green-200' : supplier.kycStatus === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' : supplier.kycStatus === 'rejected' ? 'bg-red-100 text-red-800 border-red-200' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                    {supplier.kycStatus.replace('_', ' ')}
                  </span>
                  <p className="text-sm text-gray-600">Update the KYC verification status for this supplier</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Reason / Notes *</label>
                <textarea 
                  value={kycReason}
                  onChange={(e) => setKycReason(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all resize-none" 
                  rows={4}
                  placeholder="Provide reason for approval/rejection or notes about the KYC review..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => handleKYCUpdate('approved')}
                  disabled={isSubmitting || !kycReason}
                  className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Approve KYC
                </button>
                <button 
                  onClick={() => handleKYCUpdate('rejected')}
                  disabled={isSubmitting || !kycReason}
                  className="px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Reject KYC
                </button>
              </div>

              <button 
                onClick={() => handleKYCUpdate('pending')}
                disabled={isSubmitting}
                className="w-full px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-xl hover:from-yellow-700 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Set as Pending Review
              </button>
            </div>
          )}

          {/* Verification Tab */}
          {activeTab === 'verification' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Verification Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="font-semibold text-gray-900">Email Verification</span>
                    </div>
                    {supplier.isEmailVerified ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-sm font-bold rounded-lg">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 text-sm font-bold rounded-lg">
                        Not Verified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span className="font-semibold text-gray-900">Phone Verification</span>
                    </div>
                    {supplier.isPhoneVerified ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-sm font-bold rounded-lg">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 text-sm font-bold rounded-lg">
                        Not Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={handleVerifyEmail}
                  disabled={isSubmitting || supplier.isEmailVerified}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {supplier.isEmailVerified ? 'Email Verified' : 'Send Email Verification'}
                </button>
                <button 
                  onClick={handleVerifyPhone}
                  disabled={isSubmitting || supplier.isPhoneVerified}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {supplier.isPhoneVerified ? 'Phone Verified' : 'Send Phone Verification'}
                </button>
              </div>
            </div>
          )}

          {/* Status Tab */}
          {activeTab === 'status' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Supplier Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Supplier ID</p>
                    <p className="text-sm font-mono font-bold text-gray-900">{supplier.id}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Total Products</p>
                    <p className="text-sm font-bold text-gray-900">{supplier.totalProducts || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Total Orders</p>
                    <p className="text-sm font-bold text-gray-900">{supplier.totalOrders || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Rating</p>
                    <p className="text-sm font-bold text-green-600">
                      {supplier.supplierRating ? `${supplier.supplierRating.toFixed(1)} ⭐` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Member Since</p>
                    <p className="text-sm font-bold text-gray-900">{new Date(supplier.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Last Login</p>
                    <p className="text-sm font-bold text-gray-900">
                      {supplier.lastLoginAt ? new Date(supplier.lastLoginAt).toLocaleDateString() : 'Never'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="font-bold text-blue-900 text-sm mb-1">Supplier Account Status</p>
                    <p className="text-sm text-blue-800">This supplier account is currently active. You can manage KYC status, verification, and contact information from the respective tabs.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-8 py-6 bg-gray-50 border-t-2 border-gray-200 rounded-b-3xl flex justify-end gap-3">
          <button 
            onClick={onClose} 
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white transition-all font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

