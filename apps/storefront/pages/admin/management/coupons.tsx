import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';

interface Coupon {
  id: string;
  name: string;
  description: string;
  couponCode: string;
  codePrefix: string;
  promotionType: string;
  discountValue: number;
  maxDiscount: number;
  minPurchase: number;
  isSingleUse: boolean;
  usageCount: number;
  usageLimit: number;
  usageLimitPerUser: number;
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  totalRevenue: number;
  totalDiscountGiven: number;
  totalOrders: number;
  createdAt: string;
}

interface CouponValidation {
  isValid: boolean;
  discountAmount: number;
  finalAmount: number;
  message?: string;
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [filteredCoupons, setFilteredCoupons] = useState<Coupon[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showValidateModal, setShowValidateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const [statistics, setStatistics] = useState({
    totalCoupons: 0,
    activeCoupons: 0,
    usedCoupons: 0,
    totalRevenue: 0,
    totalDiscount: 0,
    averageDiscount: 0,
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [coupons, search, filterStatus]);

  const fetchCoupons = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/promotions`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { type: 'coupon_code' }
      });
      
      const couponData = response.data.promotions || response.data || [];
      setCoupons(couponData);
      calculateStatistics(couponData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching coupons:', error);
      setLoading(false);
    }
  };

  const calculateStatistics = (couponData: Coupon[]) => {
    const stats = {
      totalCoupons: couponData.length,
      activeCoupons: couponData.filter(c => c.status === 'active').length,
      usedCoupons: couponData.filter(c => c.usageCount > 0).length,
      totalRevenue: couponData.reduce((sum, c) => sum + (c.totalRevenue || 0), 0),
      totalDiscount: couponData.reduce((sum, c) => sum + (c.totalDiscountGiven || 0), 0),
      averageDiscount: 0,
    };
    
    if (stats.usedCoupons > 0) {
      stats.averageDiscount = stats.totalDiscount / stats.usedCoupons;
    }
    
    setStatistics(stats);
  };

  const applyFilters = () => {
    let filtered = [...coupons];

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(searchLower) ||
        c.couponCode?.toLowerCase().includes(searchLower) ||
        c.description?.toLowerCase().includes(searchLower)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(c => c.status === filterStatus);
    }

    setFilteredCoupons(filtered);
    setCurrentPage(1);
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    showNotification('Coupon code copied to clipboard!');
  };

  const handleDelete = async (couponId: string) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/promotions/${couponId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchCoupons();
      showNotification('Coupon deleted successfully!');
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Error deleting coupon', 'error');
    }
  };

  const handleStatusUpdate = async (couponId: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/promotions/${couponId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchCoupons();
      showNotification('Coupon status updated successfully!');
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Error updating status', 'error');
    }
  };

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    alert(message);
  };

  const paginatedCoupons = filteredCoupons.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredCoupons.length / itemsPerPage);

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-500 border-t-transparent"></div>
        </div>
      </ManagementLayout>
    );
  }

  return (
    <ManagementLayout>
      <Head>
        <title>Coupons Management | Afri-Mall Admin</title>
      </Head>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Coupon Codes</h1>
            <p className="text-gray-600 mt-1">Create and manage discount coupon codes for your customers</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowValidateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Validate Coupon
            </button>
            <button 
              onClick={() => setShowBulkModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Bulk Generate
            </button>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-xl hover:from-pink-700 hover:to-purple-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Coupon
            </button>
          </div>
        </div>

        {/* Statistics Dashboard - Unique Design */}
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Coupon Analytics</h2>
                <p className="text-pink-100 text-sm">Real-time performance metrics</p>
              </div>
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-white text-sm font-semibold">Live</span>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <div className="grid grid-cols-6 gap-6">
              {/* Total Coupons - Progress Circle */}
              <div className="text-center">
                <div className="relative inline-flex items-center justify-center">
                  <svg className="w-24 h-24 transform -rotate-90">
                    <circle cx="48" cy="48" r="40" stroke="#E5E7EB" strokeWidth="8" fill="none" />
                    <circle 
                      cx="48" cy="48" r="40" 
                      stroke="url(#gradient1)" 
                      strokeWidth="8" 
                      fill="none"
                      strokeDasharray={`${(statistics.totalCoupons / Math.max(statistics.totalCoupons, 1)) * 251.2} 251.2`}
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#EC4899" />
                        <stop offset="100%" stopColor="#8B5CF6" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute">
                    <p className="text-2xl font-bold text-gray-900">{statistics.totalCoupons}</p>
                  </div>
                </div>
                <p className="text-xs font-semibold text-gray-600 mt-2">Total Coupons</p>
              </div>

              {/* Active Coupons - Vertical Bar */}
              <div className="text-center">
                <div className="flex flex-col items-center justify-end h-24">
                  <p className="text-2xl font-bold text-green-600 mb-2">{statistics.activeCoupons}</p>
                  <div className="w-12 bg-gray-200 rounded-full overflow-hidden flex-1 max-h-16">
                    <div 
                      className="w-full bg-gradient-to-t from-green-500 to-emerald-400 rounded-full transition-all duration-500"
                      style={{ height: `${(statistics.activeCoupons / Math.max(statistics.totalCoupons, 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <p className="text-xs font-semibold text-gray-600 mt-2">Active Now</p>
              </div>

              {/* Used Coupons - Horizontal Progress */}
              <div className="text-center">
                <div className="flex flex-col items-center justify-center h-24">
                  <p className="text-2xl font-bold text-blue-600 mb-3">{statistics.usedCoupons}</p>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${(statistics.usedCoupons / Math.max(statistics.totalCoupons, 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <p className="text-xs font-semibold text-gray-600 mt-2">Used</p>
              </div>

              {/* Total Revenue - Animated Number */}
              <div className="text-center">
                <div className="flex flex-col items-center justify-center h-24 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl border border-yellow-200">
                  <svg className="w-8 h-8 text-yellow-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xl font-bold text-yellow-700">GHS {statistics.totalRevenue.toFixed(0)}</p>
                </div>
                <p className="text-xs font-semibold text-gray-600 mt-2">Revenue</p>
              </div>

              {/* Total Discount - Badge Style */}
              <div className="text-center">
                <div className="flex flex-col items-center justify-center h-24 bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl border border-red-200">
                  <svg className="w-8 h-8 text-red-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <p className="text-xl font-bold text-red-700">GHS {statistics.totalDiscount.toFixed(0)}</p>
                </div>
                <p className="text-xs font-semibold text-gray-600 mt-2">Discounted</p>
              </div>

              {/* Average Discount - Semi-circle Gauge */}
              <div className="text-center">
                <div className="flex flex-col items-center justify-center h-24 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-200">
                  <svg className="w-8 h-8 text-indigo-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  <p className="text-xl font-bold text-indigo-700">GHS {statistics.averageDiscount.toFixed(0)}</p>
                </div>
                <p className="text-xs font-semibold text-gray-600 mt-2">Avg Value</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Search Coupons</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or code..." 
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all" 
                />
                <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Filter by Status</label>
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="scheduled">Scheduled</option>
                <option value="paused">Paused</option>
                <option value="expired">Expired</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
        </div>

        {/* Coupons Table */}
        <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-pink-50 to-purple-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Coupon Code</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Discount</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Usage</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Valid Until</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Performance</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-gray-200">
                {paginatedCoupons.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                        </svg>
                        <p className="text-gray-500 font-semibold text-lg">No coupons found</p>
                        <p className="text-gray-400 text-sm">Create your first coupon to get started</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedCoupons.map((coupon) => (
                    <tr key={coupon.id} className="hover:bg-pink-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <code className="px-3 py-1 bg-gradient-to-r from-pink-100 to-purple-100 text-pink-700 rounded-lg font-mono font-bold text-sm">
                            {coupon.couponCode}
                          </code>
                          <button 
                            onClick={() => handleCopyCoupon(coupon.couponCode)}
                            className="p-1 hover:bg-gray-100 rounded transition-colors"
                            title="Copy code"
                          >
                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-bold text-gray-900">{coupon.name}</p>
                          {coupon.isSingleUse && (
                            <span className="inline-block px-2 py-0.5 bg-orange-100 text-orange-800 text-xs font-bold rounded mt-1">
                              SINGLE-USE
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-lg font-bold text-pink-600">
                          {coupon.promotionType === 'percentage_discount' 
                            ? `${coupon.discountValue}%` 
                            : `GHS ${coupon.discountValue}`}
                        </div>
                        {coupon.minPurchase > 0 && (
                          <p className="text-xs text-gray-500">Min: GHS {coupon.minPurchase}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-bold text-gray-900">
                            {coupon.usageCount} / {coupon.usageLimit || '∞'}
                          </p>
                          {coupon.usageLimit > 0 && (
                            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                              <div 
                                className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full"
                                style={{ width: `${Math.min((coupon.usageCount / coupon.usageLimit) * 100, 100)}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(coupon.status)}`}>
                          {coupon.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          <p className="text-gray-900">{new Date(coupon.endDate).toLocaleDateString()}</p>
                          <p className="text-gray-500">{new Date(coupon.endDate).toLocaleTimeString()}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="text-green-600 font-bold">GHS {coupon.totalRevenue.toFixed(2)}</p>
                          <p className="text-gray-500">{coupon.totalOrders} orders</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end gap-2">
                          {coupon.status === 'active' && (
                            <button 
                              onClick={() => handleStatusUpdate(coupon.id, 'paused')}
                              className="p-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-all"
                              title="Pause"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                          )}
                          {(coupon.status === 'paused' || coupon.status === 'draft') && (
                            <button 
                              onClick={() => handleStatusUpdate(coupon.id, 'active')}
                              className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-all"
                              title="Activate"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                          )}
                          <button 
                            onClick={() => handleDelete(coupon.id)}
                            className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all"
                            title="Delete"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border-2 border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-all font-semibold"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border-2 border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-all font-semibold"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateCouponModal onClose={() => setShowCreateModal(false)} onSuccess={fetchCoupons} />
      )}

      {showBulkModal && (
        <BulkGenerateModal onClose={() => setShowBulkModal(false)} onSuccess={fetchCoupons} />
      )}

      {showValidateModal && (
        <ValidateCouponModal onClose={() => setShowValidateModal(false)} />
      )}
    </ManagementLayout>
  );
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    scheduled: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    expired: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

// Create Coupon Modal
function CreateCouponModal({ onClose, onSuccess }: any) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    couponCode: '',
    codePrefix: 'SAVE',
    discountValue: 10,
    promotionType: 'percentage_discount',
    maxDiscount: 0,
    minPurchase: 0,
    isSingleUse: false,
    usageLimit: 100,
    usageLimitPerUser: 1,
    startDate: new Date().toISOString().slice(0, 16),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  });

  const handleSubmit = async () => {
    if (!formData.name) {
      alert('Please enter a coupon name');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/promotions`,
        { ...formData, promotionType: 'coupon_code' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Coupon created successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error creating coupon');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b-2 border-gray-200 px-8 py-6 z-10">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Create New Coupon</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Coupon Name *</label>
            <input 
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="e.g., First Order Discount"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Describe this coupon..."
              rows={2}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Coupon Code</label>
              <input 
                type="text"
                value={formData.couponCode}
                onChange={(e) => setFormData({...formData, couponCode: e.target.value.toUpperCase()})}
                placeholder="Auto-generated if empty"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Code Prefix</label>
              <input 
                type="text"
                value={formData.codePrefix}
                onChange={(e) => setFormData({...formData, codePrefix: e.target.value.toUpperCase()})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Discount Type</label>
              <select 
                value={formData.promotionType}
                onChange={(e) => setFormData({...formData, promotionType: e.target.value as any})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="percentage_discount">Percentage (%)</option>
                <option value="fixed_amount">Fixed Amount (GHS)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                {formData.promotionType === 'percentage_discount' ? 'Discount (%)' : 'Discount (GHS)'}
              </label>
              <input 
                type="number"
                value={formData.discountValue}
                onChange={(e) => setFormData({...formData, discountValue: Number(e.target.value)})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Min Purchase (GHS)</label>
              <input 
                type="number"
                value={formData.minPurchase}
                onChange={(e) => setFormData({...formData, minPurchase: Number(e.target.value)})}
                placeholder="0 = no minimum"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
            </div>

            {formData.promotionType === 'percentage_discount' && (
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Max Discount (GHS)</label>
                <input 
                  type="number"
                  value={formData.maxDiscount}
                  onChange={(e) => setFormData({...formData, maxDiscount: Number(e.target.value)})}
                  placeholder="0 = no limit"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Total Usage Limit</label>
              <input 
                type="number"
                value={formData.usageLimit}
                onChange={(e) => setFormData({...formData, usageLimit: Number(e.target.value)})}
                placeholder="0 = unlimited"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Usage Per User</label>
              <input 
                type="number"
                value={formData.usageLimitPerUser}
                onChange={(e) => setFormData({...formData, usageLimitPerUser: Number(e.target.value)})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-pink-50 rounded-xl">
            <input 
              type="checkbox"
              checked={formData.isSingleUse}
              onChange={(e) => setFormData({...formData, isSingleUse: e.target.checked})}
              className="w-5 h-5"
            />
            <label className="text-sm font-semibold text-gray-700">Single-use coupon (one time per customer)</label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Start Date</label>
              <input 
                type="datetime-local"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">End Date</label>
              <input 
                type="datetime-local"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t-2 border-gray-200 px-8 py-6 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-100 transition-all font-semibold"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            className="px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-xl hover:from-pink-700 hover:to-purple-700 transition-all font-semibold"
          >
            Create Coupon
          </button>
        </div>
      </div>
    </div>
  );
}

// Bulk Generate Modal
function BulkGenerateModal({ onClose, onSuccess }: any) {
  const [count, setCount] = useState(50);
  const [prefix, setPrefix] = useState('BULK');
  const [discount, setDiscount] = useState(15);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const promotionData = {
        name: `Bulk Campaign - ${prefix}`,
        description: `${count} single-use coupons with ${discount}% discount`,
        promotionType: 'coupon_code',
        discountValue: discount,
        codePrefix: prefix,
        isSingleUse: true,
        usageLimitPerUser: 1,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/promotions/bulk-generate`,
        { count, promotionData },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert(`Successfully generated ${count} coupon codes!`);
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error generating coupons');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full">
        <div className="border-b-2 border-gray-200 px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Bulk Generate Coupons</h2>
              <p className="text-sm text-gray-600 mt-1">Create multiple single-use coupon codes</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Number of Coupons *</label>
            <input 
              type="number"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              min={1}
              max={1000}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
            <p className="text-sm text-gray-500 mt-1">Maximum: 1000 coupons</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Code Prefix *</label>
            <input 
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value.toUpperCase())}
              maxLength={10}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
            <p className="text-sm text-gray-500 mt-1">Example: {prefix}A1B2C3D4</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Discount Percentage *</label>
            <div className="flex items-center gap-4">
              <input 
                type="range"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                min={5}
                max={75}
                className="flex-1"
              />
              <span className="text-2xl font-bold text-orange-600 min-w-[4rem] text-right">{discount}%</span>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm">
                <p className="font-bold text-gray-900 mb-1">Bulk Generation Details:</p>
                <ul className="text-gray-700 space-y-1">
                  <li>• All coupons will be single-use only</li>
                  <li>• Valid for 30 days from creation</li>
                  <li>• Unique codes auto-generated</li>
                  <li>• Perfect for campaigns & giveaways</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-gray-200 px-8 py-6 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-100 transition-all font-semibold"
          >
            Cancel
          </button>
          <button 
            onClick={handleGenerate}
            disabled={loading || count < 1}
            className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all font-semibold disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                Generating...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate {count} Coupons
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// Validate Coupon Modal
function ValidateCouponModal({ onClose }: any) {
  const [couponCode, setCouponCode] = useState('');
  const [cartTotal, setCartTotal] = useState(100);
  const [validation, setValidation] = useState<CouponValidation | null>(null);
  const [loading, setLoading] = useState(false);

  const handleValidate = async () => {
    if (!couponCode) {
      alert('Please enter a coupon code');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/promotions/apply-coupon`,
        {
          couponCode: couponCode.toUpperCase(),
          userId: 'test-user',
          cartTotal,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setValidation(response.data);
    } catch (error: any) {
      setValidation({
        isValid: false,
        discountAmount: 0,
        finalAmount: cartTotal,
        message: error.response?.data?.message || 'Invalid coupon code',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="border-b-2 border-gray-200 px-8 py-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Validate Coupon</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Coupon Code</label>
            <input 
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-lg uppercase"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Cart Total (GHS)</label>
            <input 
              type="number"
              value={cartTotal}
              onChange={(e) => setCartTotal(Number(e.target.value))}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {validation && (
            <div className={`rounded-xl p-6 ${validation.isValid ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
              <div className="flex items-center gap-3 mb-4">
                {validation.isValid ? (
                  <>
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-lg font-bold text-green-900">Valid Coupon!</p>
                      <p className="text-sm text-green-700">{validation.message}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-lg font-bold text-red-900">Invalid Coupon</p>
                      <p className="text-sm text-red-700">{validation.message}</p>
                    </div>
                  </>
                )}
              </div>

              {validation.isValid && (
                <div className="space-y-2 pt-4 border-t-2 border-green-200">
                  <div className="flex justify-between">
                    <span className="text-gray-700">Original Amount:</span>
                    <span className="font-bold">GHS {cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-green-700">
                    <span className="font-semibold">Discount:</span>
                    <span className="font-bold">- GHS {validation.discountAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xl pt-2 border-t-2 border-green-200">
                    <span className="font-bold text-gray-900">Final Amount:</span>
                    <span className="font-bold text-green-700">GHS {validation.finalAmount.toFixed(2)}</span>
                  </div>
                  <div className="text-center text-2xl font-bold text-green-600 pt-2">
                    You Save: GHS {validation.discountAmount.toFixed(2)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t-2 border-gray-200 px-8 py-6 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-100 transition-all font-semibold"
          >
            Close
          </button>
          <button 
            onClick={handleValidate}
            disabled={loading || !couponCode}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold disabled:opacity-50"
          >
            {loading ? 'Validating...' : 'Validate'}
          </button>
        </div>
      </div>
    </div>
  );
}

export { };

