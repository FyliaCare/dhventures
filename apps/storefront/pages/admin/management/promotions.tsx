import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';

interface Promotion {
  id: string;
  name: string;
  description: string;
  promotionType: 'percentage_discount' | 'fixed_amount' | 'buy_x_get_y' | 'free_shipping' | 'bundle_deal' | 'flash_sale' | 'coupon_code' | 'cashback';
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'expired' | 'cancelled';
  discountValue: number;
  maxDiscount: number;
  minPurchase: number;
  couponCode: string;
  codePrefix: string;
  isSingleUse: boolean;
  discountTarget: 'all_products' | 'specific_products' | 'specific_categories' | 'specific_brands' | 'minimum_purchase';
  targetProducts: string[];
  targetCategories: string[];
  targetBrands: string[];
  buyQuantity: number;
  getQuantity: number;
  getProductId: string;
  bundleProducts: Array<{ productId: string; quantity: number }>;
  bundlePrice: number;
  usageLimit: number;
  usageLimitPerUser: number;
  usageCount: number;
  startDate: string;
  endDate: string;
  customerEligibility: 'all' | 'new_customers' | 'returning_customers' | 'specific_customers';
  eligibleCustomers: string[];
  minCustomerOrders: number;
  canStack: boolean;
  stackableWith: string[];
  displayBanner: boolean;
  bannerText: string;
  bannerColor: string;
  badgeText: string;
  showCountdown: boolean;
  priority: number;
  totalRevenue: number;
  totalDiscountGiven: number;
  totalOrders: number;
  conversionRate: number;
  viewsCount: number;
  notifyCustomers: boolean;
  notificationSent: boolean;
  termsConditions: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface Statistics {
  totalPromotions: number;
  activePromotions: number;
  scheduledPromotions: number;
  expiredPromotions: number;
  totalRevenue: number;
  totalDiscount: number;
  totalOrders: number;
  averageDiscount: number;
}

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [filteredPromotions, setFilteredPromotions] = useState<Promotion[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    totalPromotions: 0,
    activePromotions: 0,
    scheduledPromotions: 0,
    expiredPromotions: 0,
    totalRevenue: 0,
    totalDiscount: 0,
    totalOrders: 0,
    averageDiscount: 0,
  });
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    fetchPromotions();
    fetchStatistics();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [promotions, search, filterStatus, filterType]);

  const fetchPromotions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/promotions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const promotionsData = response.data.promotions || response.data || [];
      setPromotions(promotionsData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching promotions:', error);
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/promotions/stats/summary`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...promotions];

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.couponCode?.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(p => p.status === filterStatus);
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(p => p.promotionType === filterType);
    }

    setFilteredPromotions(filtered);
    setCurrentPage(1);
  };

  const handleStatusUpdate = async (promotionId: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/promotions/${promotionId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchPromotions();
      alert('Promotion status updated successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error updating status');
    }
  };

  const handleDelete = async (promotionId: string) => {
    if (!confirm('Are you sure you want to delete this promotion?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/promotions/${promotionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchPromotions();
      alert('Promotion deleted successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error deleting promotion');
    }
  };

  const paginatedPromotions = filteredPromotions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredPromotions.length / itemsPerPage);

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500 border-t-transparent"></div>
        </div>
      </ManagementLayout>
    );
  }

  return (
    <ManagementLayout>
      <Head>
        <title>Promotions Management | Afri-Mall Admin</title>
      </Head>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Promotions & Discounts</h1>
            <p className="text-gray-600 mt-1">Create and manage promotional campaigns, coupons, and special offers</p>
          </div>
          <div className="flex gap-3">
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
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Promotion
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white border-2 border-purple-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Total Promotions</p>
                <p className="text-3xl font-bold mt-2">{statistics.totalPromotions}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white border-2 border-green-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Active Now</p>
                <p className="text-3xl font-bold mt-2">{statistics.activePromotions}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white border-2 border-blue-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Total Revenue</p>
                <p className="text-3xl font-bold mt-2">GHS {statistics.totalRevenue.toFixed(2)}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white border-2 border-orange-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Total Discount Given</p>
                <p className="text-3xl font-bold mt-2">GHS {statistics.totalDiscount.toFixed(2)}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Search</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search promotions..." 
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all" 
                />
                <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Status</label>
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="expired">Expired</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Type</label>
              <select 
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
              >
                <option value="all">All Types</option>
                <option value="percentage_discount">Percentage Discount</option>
                <option value="fixed_amount">Fixed Amount</option>
                <option value="buy_x_get_y">Buy X Get Y</option>
                <option value="free_shipping">Free Shipping</option>
                <option value="bundle_deal">Bundle Deal</option>
                <option value="flash_sale">Flash Sale</option>
                <option value="coupon_code">Coupon Code</option>
                <option value="cashback">Cashback</option>
              </select>
            </div>
          </div>
        </div>

        {/* Promotions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {paginatedPromotions.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16">
              <svg className="w-24 h-24 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <p className="text-gray-500 font-semibold text-lg">No promotions found</p>
              <p className="text-gray-400 text-sm">Create your first promotion to get started</p>
            </div>
          ) : (
            paginatedPromotions.map((promotion) => (
              <div 
                key={promotion.id} 
                className="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-lg hover:shadow-xl transition-all hover:scale-105 transform"
              >
                {/* Status Badge */}
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(promotion.status)}`}>
                    {promotion.status}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getTypeColor(promotion.promotionType)}`}>
                    {getTypeLabel(promotion.promotionType)}
                  </span>
                </div>

                {/* Promotion Info */}
                <h3 className="text-lg font-bold text-gray-900 mb-2">{promotion.name}</h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{promotion.description}</p>

                {/* Discount Details */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">Discount:</span>
                    <span className="text-2xl font-bold text-purple-600">
                      {promotion.promotionType === 'percentage_discount' 
                        ? `${promotion.discountValue}%` 
                        : `GHS ${promotion.discountValue}`}
                    </span>
                  </div>
                  {promotion.couponCode && (
                    <div className="mt-2 pt-2 border-t border-purple-200">
                      <span className="text-xs text-gray-600">Code: </span>
                      <span className="text-sm font-mono font-bold text-purple-700">{promotion.couponCode}</span>
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600">Uses</p>
                    <p className="text-lg font-bold text-blue-600">{promotion.usageCount}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600">Revenue</p>
                    <p className="text-lg font-bold text-green-600">GHS {promotion.totalRevenue.toFixed(0)}</p>
                  </div>
                </div>

                {/* Dates */}
                <div className="text-xs text-gray-500 mb-4">
                  <p>Start: {new Date(promotion.startDate).toLocaleDateString()}</p>
                  <p>End: {new Date(promotion.endDate).toLocaleDateString()}</p>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => { setSelectedPromotion(promotion); setShowDetailsModal(true); }}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all text-sm font-semibold"
                  >
                    Details
                  </button>
                  <button 
                    onClick={() => { setSelectedPromotion(promotion); setShowEditModal(true); }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => handleDelete(promotion.id)}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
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

      {/* Modals will be added in next file */}
      {showDetailsModal && selectedPromotion && (
        <DetailsModal 
          promotion={selectedPromotion} 
          onClose={() => { setShowDetailsModal(false); setSelectedPromotion(null); }}
          onStatusUpdate={handleStatusUpdate}
        />
      )}

      {showCreateModal && (
        <CreatePromotionModal 
          onClose={() => setShowCreateModal(false)} 
          onSuccess={() => { fetchPromotions(); fetchStatistics(); }} 
        />
      )}

      {showEditModal && selectedPromotion && (
        <EditPromotionModal 
          promotion={selectedPromotion}
          onClose={() => { setShowEditModal(false); setSelectedPromotion(null); }} 
          onSuccess={() => { fetchPromotions(); fetchStatistics(); }} 
        />
      )}

      {showBulkModal && (
        <BulkGenerateModal 
          onClose={() => setShowBulkModal(false)} 
          onSuccess={() => { fetchPromotions(); fetchStatistics(); }} 
        />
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

function getTypeColor(type: string) {
  const colors: Record<string, string> = {
    percentage_discount: 'bg-purple-100 text-purple-800',
    fixed_amount: 'bg-blue-100 text-blue-800',
    buy_x_get_y: 'bg-green-100 text-green-800',
    free_shipping: 'bg-cyan-100 text-cyan-800',
    bundle_deal: 'bg-orange-100 text-orange-800',
    flash_sale: 'bg-red-100 text-red-800',
    coupon_code: 'bg-pink-100 text-pink-800',
    cashback: 'bg-indigo-100 text-indigo-800',
  };
  return colors[type] || 'bg-gray-100 text-gray-800';
}

function getTypeLabel(type: string) {
  const labels: Record<string, string> = {
    percentage_discount: '% OFF',
    fixed_amount: 'FIXED',
    buy_x_get_y: 'BXGY',
    free_shipping: 'FREE SHIP',
    bundle_deal: 'BUNDLE',
    flash_sale: 'FLASH',
    coupon_code: 'COUPON',
    cashback: 'CASHBACK',
  };
  return labels[type] || type.toUpperCase();
}

// Modal components
function CreatePromotionModal({ onClose, onSuccess }: any) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    promotionType: 'percentage_discount',
    discountValue: 0,
    maxDiscount: 0,
    minPurchase: 0,
    couponCode: '',
    codePrefix: 'PROMO',
    isSingleUse: false,
    discountTarget: 'all_products',
    targetProducts: [] as string[],
    targetCategories: [] as string[],
    targetBrands: [] as string[],
    buyQuantity: 1,
    getQuantity: 1,
    getProductId: '',
    bundleProducts: [] as Array<{ productId: string; quantity: number }>,
    bundlePrice: 0,
    usageLimit: 0,
    usageLimitPerUser: 0,
    startDate: '',
    endDate: '',
    customerEligibility: 'all',
    eligibleCustomers: [] as string[],
    minCustomerOrders: 0,
    canStack: false,
    stackableWith: [] as string[],
    displayBanner: false,
    bannerText: '',
    bannerColor: '#FF5722',
    badgeText: '',
    showCountdown: false,
    priority: 0,
    notifyCustomers: false,
    termsConditions: '',
  });

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/promotions`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Promotion created successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error creating promotion');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b-2 border-gray-200 px-8 py-6 z-10">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Create New Promotion</h2>
              <p className="text-sm text-gray-600 mt-1">Step {step} of 3</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Promotion Name *</label>
                <input 
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g., Summer Sale 2024"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe your promotion..."
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">Promotion Type *</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'percentage_discount', label: 'Percentage Discount', icon: '%', color: 'purple' },
                    { value: 'fixed_amount', label: 'Fixed Amount', icon: 'GHS', color: 'blue' },
                    { value: 'buy_x_get_y', label: 'Buy X Get Y', icon: '🎁', color: 'green' },
                    { value: 'free_shipping', label: 'Free Shipping', icon: '🚚', color: 'cyan' },
                    { value: 'bundle_deal', label: 'Bundle Deal', icon: '📦', color: 'orange' },
                    { value: 'flash_sale', label: 'Flash Sale', icon: '⚡', color: 'red' },
                    { value: 'coupon_code', label: 'Coupon Code', icon: '🎫', color: 'pink' },
                    { value: 'cashback', label: 'Cashback', icon: '💰', color: 'indigo' },
                  ].map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setFormData({...formData, promotionType: type.value as any})}
                      className={`p-4 border-2 rounded-xl text-left transition-all ${
                        formData.promotionType === type.value
                          ? `border-${type.color}-500 bg-${type.color}-50`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-2">{type.icon}</div>
                      <div className="font-bold text-sm">{type.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {formData.promotionType === 'percentage_discount' ? 'Discount Percentage (%)' : 'Discount Amount (GHS)'} *
                  </label>
                  <input 
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({...formData, discountValue: Number(e.target.value)})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                {formData.promotionType === 'percentage_discount' && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Max Discount (GHS)</label>
                    <input 
                      type="number"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({...formData, maxDiscount: Number(e.target.value)})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Minimum Purchase (GHS)</label>
                  <input 
                    type="number"
                    value={formData.minPurchase}
                    onChange={(e) => setFormData({...formData, minPurchase: Number(e.target.value)})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>

              {formData.promotionType === 'coupon_code' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Coupon Code</label>
                    <input 
                      type="text"
                      value={formData.couponCode}
                      onChange={(e) => setFormData({...formData, couponCode: e.target.value.toUpperCase()})}
                      placeholder="Auto-generated if empty"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Code Prefix</label>
                    <input 
                      type="text"
                      value={formData.codePrefix}
                      onChange={(e) => setFormData({...formData, codePrefix: e.target.value.toUpperCase()})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl">
                <input 
                  type="checkbox"
                  checked={formData.isSingleUse}
                  onChange={(e) => setFormData({...formData, isSingleUse: e.target.checked})}
                  className="w-5 h-5"
                />
                <label className="text-sm font-semibold text-gray-700">Single-use coupon (one per customer)</label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Usage Limit (Total)</label>
                  <input 
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({...formData, usageLimit: Number(e.target.value)})}
                    placeholder="0 = unlimited"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Usage Limit (Per User)</label>
                  <input 
                    type="number"
                    value={formData.usageLimitPerUser}
                    onChange={(e) => setFormData({...formData, usageLimitPerUser: Number(e.target.value)})}
                    placeholder="0 = unlimited"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Start Date *</label>
                  <input 
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">End Date *</label>
                  <input 
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl">
                  <input 
                    type="checkbox"
                    checked={formData.displayBanner}
                    onChange={(e) => setFormData({...formData, displayBanner: e.target.checked})}
                    className="w-5 h-5"
                  />
                  <label className="text-sm font-semibold text-gray-700">Display promotional banner</label>
                </div>

                {formData.displayBanner && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Banner Text</label>
                      <input 
                        type="text"
                        value={formData.bannerText}
                        onChange={(e) => setFormData({...formData, bannerText: e.target.value})}
                        placeholder="e.g., Limited Time Offer!"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Banner Color</label>
                      <input 
                        type="color"
                        value={formData.bannerColor}
                        onChange={(e) => setFormData({...formData, bannerColor: e.target.value})}
                        className="w-full h-12 px-2 py-1 border-2 border-gray-200 rounded-xl"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                  <input 
                    type="checkbox"
                    checked={formData.showCountdown}
                    onChange={(e) => setFormData({...formData, showCountdown: e.target.checked})}
                    className="w-5 h-5"
                  />
                  <label className="text-sm font-semibold text-gray-700">Show countdown timer</label>
                </div>

                <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
                  <input 
                    type="checkbox"
                    checked={formData.notifyCustomers}
                    onChange={(e) => setFormData({...formData, notifyCustomers: e.target.checked})}
                    className="w-5 h-5"
                  />
                  <label className="text-sm font-semibold text-gray-700">Notify customers via email</label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Terms & Conditions</label>
                <textarea 
                  value={formData.termsConditions}
                  onChange={(e) => setFormData({...formData, termsConditions: e.target.value})}
                  placeholder="Add any terms and conditions..."
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t-2 border-gray-200 px-8 py-6 flex justify-between">
          {step > 1 && (
            <button 
              onClick={() => setStep(step - 1)}
              className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-100 transition-all font-semibold"
            >
              Previous
            </button>
          )}
          {step < 3 ? (
            <button 
              onClick={() => setStep(step + 1)}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all font-semibold ml-auto"
            >
              Next Step
            </button>
          ) : (
            <button 
              onClick={handleSubmit}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all font-semibold ml-auto"
            >
              Create Promotion
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailsModal({ promotion, onClose, onStatusUpdate }: any) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b-2 border-gray-200 px-8 py-6 z-10">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">{promotion.name}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Status & Type */}
          <div className="flex gap-3">
            <span className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusColor(promotion.status)}`}>
              {promotion.status.toUpperCase()}
            </span>
            <span className={`px-4 py-2 rounded-full text-sm font-bold ${getTypeColor(promotion.promotionType)}`}>
              {getTypeLabel(promotion.promotionType)}
            </span>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-2">Description</h3>
            <p className="text-gray-600">{promotion.description || 'No description'}</p>
          </div>

          {/* Performance Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-sm text-gray-600">Uses</p>
              <p className="text-2xl font-bold text-blue-600">{promotion.usageCount}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-sm text-gray-600">Revenue</p>
              <p className="text-2xl font-bold text-green-600">GHS {promotion.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-4">
              <p className="text-sm text-gray-600">Discount Given</p>
              <p className="text-2xl font-bold text-orange-600">GHS {promotion.totalDiscountGiven.toFixed(2)}</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4">
              <p className="text-sm text-gray-600">Orders</p>
              <p className="text-2xl font-bold text-purple-600">{promotion.totalOrders}</p>
            </div>
          </div>

          {/* Discount Details */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Discount Configuration</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Discount Value</p>
                <p className="font-bold text-purple-600">
                  {promotion.promotionType === 'percentage_discount' 
                    ? `${promotion.discountValue}%` 
                    : `GHS ${promotion.discountValue}`}
                </p>
              </div>
              {promotion.minPurchase > 0 && (
                <div>
                  <p className="text-gray-600">Minimum Purchase</p>
                  <p className="font-bold">GHS {promotion.minPurchase}</p>
                </div>
              )}
              {promotion.couponCode && (
                <div>
                  <p className="text-gray-600">Coupon Code</p>
                  <p className="font-bold font-mono text-purple-700">{promotion.couponCode}</p>
                </div>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Start Date</p>
              <p className="font-bold">{new Date(promotion.startDate).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">End Date</p>
              <p className="font-bold">{new Date(promotion.endDate).toLocaleString()}</p>
            </div>
          </div>

          {/* Terms */}
          {promotion.termsConditions && (
            <div>
              <h3 className="text-sm font-bold text-gray-700 mb-2">Terms & Conditions</h3>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{promotion.termsConditions}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {promotion.status === 'draft' && (
              <button 
                onClick={() => { onStatusUpdate(promotion.id, 'active'); onClose(); }}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all font-semibold"
              >
                Activate
              </button>
            )}
            {promotion.status === 'active' && (
              <button 
                onClick={() => { onStatusUpdate(promotion.id, 'paused'); onClose(); }}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-xl hover:from-yellow-700 hover:to-orange-700 transition-all font-semibold"
              >
                Pause
              </button>
            )}
            {promotion.status === 'paused' && (
              <button 
                onClick={() => { onStatusUpdate(promotion.id, 'active'); onClose(); }}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all font-semibold"
              >
                Resume
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EditPromotionModal({ promotion, onClose, onSuccess }: any) {
  return <CreatePromotionModal onClose={onClose} onSuccess={onSuccess} />;
}

function BulkGenerateModal({ onClose, onSuccess }: any) {
  const [count, setCount] = useState(10);
  const [prefix, setPrefix] = useState('BULK');
  const [discount, setDiscount] = useState(10);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const promotionData = {
        name: `Bulk Coupon Campaign`,
        description: `Bulk generated ${count} coupons with ${discount}% discount`,
        promotionType: 'coupon_code',
        discountValue: discount,
        codePrefix: prefix,
        isSingleUse: true,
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
            <h2 className="text-2xl font-bold text-gray-900">Bulk Generate Coupons</h2>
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
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Code Prefix *</label>
            <input 
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
            <p className="text-sm text-gray-500 mt-1">Example: {prefix}12AB34CD</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Discount Percentage *</label>
            <input 
              type="number"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
              min={1}
              max={100}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> All coupons will be single-use and valid for 30 days.
            </p>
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
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all font-semibold disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Coupons'}
          </button>
        </div>
      </div>
    </div>
  );
}

export { };

