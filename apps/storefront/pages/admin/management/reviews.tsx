import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';

interface Review {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  productImage: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  title: string;
  comment: string;
  images: string[];
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  unhelpfulCount: number;
  status: 'pending' | 'published' | 'rejected' | 'flagged';
  adminReply: string;
  adminReplyBy: string;
  adminReplyAt: string;
  moderatedBy: string;
  moderatedAt: string;
  moderationReason: string;
  createdAt: string;
  updatedAt: string;
}

interface Statistics {
  total: number;
  published: number;
  pending: number;
  rejected: number;
  flagged: number;
  avgRating: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  fiveStarPercentage: number;
  verifiedPurchases: number;
  reviewsToday: number;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    published: 0,
    pending: 0,
    rejected: 0,
    flagged: 0,
    avgRating: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    fiveStarPercentage: 0,
    verifiedPurchases: 0,
    reviewsToday: 0,
  });
  
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedReviews, setSelectedReviews] = useState<string[]>([]);
  
  // Modals
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [showModerateModal, setShowModerateModal] = useState(false);
  const [currentReview, setCurrentReview] = useState<Review | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchReviews();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [reviews, search, filterStatus, filterRating]);

  const fetchReviews = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/reviews`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const reviewData = response.data.reviews || [];
      const stats = response.data.stats || statistics;
      
      setReviews(reviewData);
      setStatistics(stats);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...reviews];

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(r => 
        r.productName.toLowerCase().includes(searchLower) ||
        r.customerName.toLowerCase().includes(searchLower) ||
        r.comment.toLowerCase().includes(searchLower) ||
        r.title?.toLowerCase().includes(searchLower)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(r => r.status === filterStatus);
    }

    if (filterRating !== 'all') {
      filtered = filtered.filter(r => r.rating === parseInt(filterRating));
    }

    setFilteredReviews(filtered);
    setCurrentPage(1);
  };

  const handleStatusUpdate = async (reviewId: string, status: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/reviews/${reviewId}/status`,
        { status, moderatorId: 'admin-user' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchReviews();
      showNotification(`Review ${status} successfully!`);
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Error updating review status', 'error');
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedReviews.length === 0) {
      showNotification('Please select reviews first', 'error');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      if (action === 'delete') {
        if (!confirm(`Are you sure you want to delete ${selectedReviews.length} review(s)?`)) return;
        await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/reviews/bulk/delete`, {
          headers: { Authorization: `Bearer ${token}` },
          data: { ids: selectedReviews }
        });
      } else {
        await axios.put(
          `${process.env.NEXT_PUBLIC_API_URL}/reviews/bulk/status`,
          { ids: selectedReviews, status: action, moderatorId: 'admin-user' },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      
      setSelectedReviews([]);
      fetchReviews();
      showNotification(`Bulk action completed successfully!`);
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Error performing bulk action', 'error');
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchReviews();
      showNotification('Review deleted successfully!');
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Error deleting review', 'error');
    }
  };

  const openReplyModal = (review: Review) => {
    setCurrentReview(review);
    setShowReplyModal(true);
  };

  const openModerateModal = (review: Review) => {
    setCurrentReview(review);
    setShowModerateModal(true);
  };

  const toggleSelectReview = (reviewId: string) => {
    setSelectedReviews(prev =>
      prev.includes(reviewId) ? prev.filter(id => id !== reviewId) : [...prev, reviewId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedReviews.length === filteredReviews.length) {
      setSelectedReviews([]);
    } else {
      setSelectedReviews(filteredReviews.map(r => r.id));
    }
  };

  const showNotification = (message: string, type: string = 'success') => {
    alert(message);
  };

  const getStatusBadge = (status: string) => {
    const styles: {[key: string]: string} = {
      published: 'bg-green-100 text-green-800 border-green-300',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      rejected: 'bg-red-100 text-red-800 border-red-300',
      flagged: 'bg-orange-100 text-orange-800 border-orange-300',
    };
    return styles[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`w-4 h-4 ${i < rating ? 'text-yellow-500' : 'text-gray-300'}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  // Pagination
  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);
  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600"></div>
        </div>
      </ManagementLayout>
    );
  }

  return (
    <ManagementLayout>
      <Head>
        <title>Reviews Management | Afri-Mall Admin</title>
      </Head>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Product Reviews</h1>
            <p className="text-gray-600 mt-1">Manage and moderate customer reviews and ratings</p>
          </div>
          {selectedReviews.length > 0 && (
            <div className="flex gap-3">
              <button 
                onClick={() => handleBulkAction('published')}
                className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all font-semibold"
              >
                Approve Selected ({selectedReviews.length})
              </button>
              <button 
                onClick={() => handleBulkAction('rejected')}
                className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all font-semibold"
              >
                Reject Selected
              </button>
              <button 
                onClick={() => handleBulkAction('delete')}
                className="px-4 py-2 bg-gray-700 text-white rounded-xl hover:bg-gray-800 transition-all font-semibold"
              >
                Delete Selected
              </button>
            </div>
          )}
        </div>

        {/* Reviews Command Center */}
        <div className="grid grid-cols-12 gap-6">
          {/* Main Metrics Panel */}
          <div className="col-span-8 bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 rounded-3xl shadow-2xl border-2 border-orange-200 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-extrabold text-gray-900">Reviews Command Center</h2>
                <p className="text-gray-600 mt-1">Live customer feedback monitoring</p>
              </div>
              <div className="flex items-center gap-2 bg-green-500 px-4 py-2 rounded-full shadow-lg">
                <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                <span className="text-white font-bold text-sm">LIVE</span>
              </div>
            </div>

            {/* Mega Rating Display */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border-2 border-yellow-300 shadow-xl">
                <div className="text-center">
                  <p className="text-6xl font-black text-yellow-600 mb-2">{statistics.avgRating.toFixed(1)}</p>
                  <div className="flex items-center justify-center gap-2 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-8 h-8 ${i < Math.round(statistics.avgRating) ? 'text-yellow-500' : 'text-gray-300'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-gray-600 font-bold text-lg">Average Rating</p>
                  <p className="text-gray-500 text-sm mt-1">Based on {statistics.total} reviews</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-4 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{statistics.published}</p>
                      <p className="text-sm font-semibold opacity-90">Published</p>
                    </div>
                    <svg className="w-10 h-10 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-4 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{statistics.pending}</p>
                      <p className="text-sm font-semibold opacity-90">Awaiting Review</p>
                    </div>
                    <svg className="w-10 h-10 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Metrics */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-purple-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl">⭐</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-600">{statistics.fiveStarPercentage}%</p>
                    <p className="text-xs text-gray-600 font-semibold">5-Star Reviews</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-blue-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl">✓</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{statistics.verifiedPurchases}</p>
                    <p className="text-xs text-gray-600 font-semibold">Verified Buyers</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-rose-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl">📝</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-rose-600">{statistics.reviewsToday}</p>
                    <p className="text-xs text-gray-600 font-semibold">New Today</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rating Distribution Sidebar */}
          <div className="col-span-4 bg-white rounded-3xl shadow-2xl border-2 border-gray-200 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Rating Breakdown
            </h3>
            <div className="space-y-4">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = statistics.ratingDistribution[star as keyof typeof statistics.ratingDistribution] || 0;
                const percentage = statistics.total > 0 ? (count / statistics.total) * 100 : 0;
                return (
                  <div key={star} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-gray-900">{star}</span>
                        <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </div>
                      <span className="text-sm font-bold text-gray-600">{count}</span>
                    </div>
                    <div className="relative">
                      <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-yellow-400 via-orange-400 to-orange-500 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="absolute right-0 -top-6 text-xs font-bold text-orange-600">
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Status Summary */}
            <div className="mt-8 pt-6 border-t-2 border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 font-semibold">Rejected</span>
                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">{statistics.rejected}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 font-semibold">Flagged</span>
                <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold">{statistics.flagged}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Search Reviews</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by product, customer, or content..." 
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all" 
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
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="published">Published</option>
                <option value="rejected">Rejected</option>
                <option value="flagged">Flagged</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Filter by Rating</label>
              <select 
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
              >
                <option value="all">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg overflow-hidden">
          <div className="p-6 border-b-2 border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selectedReviews.length === filteredReviews.length && filteredReviews.length > 0}
                  onChange={toggleSelectAll}
                  className="w-5 h-5 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                />
                <h3 className="text-lg font-bold text-gray-900">
                  {filteredReviews.length} Review{filteredReviews.length !== 1 ? 's' : ''}
                </h3>
              </div>
              <div className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </div>
            </div>
          </div>

          {paginatedReviews.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-24 h-24 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <p className="text-gray-500 text-lg font-semibold">No reviews found</p>
              <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="divide-y-2 divide-gray-100">
              {paginatedReviews.map((review) => (
                <div key={review.id} className="p-6 hover:bg-gray-50 transition-all">
                  <div className="flex items-start gap-4">
                    {/* Checkbox */}
                    <input
                      type="checkbox"
                      checked={selectedReviews.includes(review.id)}
                      onChange={() => toggleSelectReview(review.id)}
                      className="mt-1 w-5 h-5 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                    />

                    {/* Product Image */}
                    {review.productImage && (
                      <img 
                        src={review.productImage} 
                        alt={review.productName}
                        className="w-20 h-20 object-cover rounded-xl border-2 border-gray-200"
                      />
                    )}

                    {/* Review Content */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-bold text-gray-900">{review.productName}</h3>
                            <span className={`px-3 py-1 text-xs font-bold rounded-full border-2 ${getStatusBadge(review.status)}`}>
                              {review.status.toUpperCase()}
                            </span>
                            {review.isVerifiedPurchase && (
                              <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-800 border-2 border-blue-300">
                                ✓ VERIFIED
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mb-2">
                            {renderStars(review.rating)}
                            <span className="text-sm font-bold text-gray-700">{review.rating}.0</span>
                            <span className="text-gray-400">•</span>
                            <span className="text-sm font-semibold text-gray-700">{review.customerName}</span>
                            <span className="text-gray-400">•</span>
                            <span className="text-sm text-gray-600">{new Date(review.createdAt).toLocaleDateString()}</span>
                          </div>
                          {review.title && (
                            <h4 className="text-md font-bold text-gray-800 mb-2">{review.title}</h4>
                          )}
                          <p className="text-gray-700 leading-relaxed mb-3">{review.comment}</p>
                          
                          {/* Review Images */}
                          {review.images && review.images.length > 0 && (
                            <div className="flex gap-2 mb-3">
                              {review.images.map((img, idx) => (
                                <img 
                                  key={idx}
                                  src={img} 
                                  alt={`Review ${idx + 1}`}
                                  className="w-16 h-16 object-cover rounded-lg border-2 border-gray-200"
                                />
                              ))}
                            </div>
                          )}

                          {/* Helpful Count */}
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                              </svg>
                              {review.helpfulCount} helpful
                            </span>
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
                              </svg>
                              {review.unhelpfulCount}
                            </span>
                          </div>

                          {/* Admin Reply */}
                          {review.adminReply && (
                            <div className="mt-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-xl">
                              <div className="flex items-center gap-2 mb-2">
                                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                                </svg>
                                <span className="text-sm font-bold text-blue-900">Admin Reply by {review.adminReplyBy}</span>
                              </div>
                              <p className="text-sm text-blue-800">{review.adminReply}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 mt-4 pt-4 border-t-2 border-gray-100">
                        {review.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleStatusUpdate(review.id, 'published')}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-semibold text-sm"
                            >
                              Approve
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate(review.id, 'rejected')}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-semibold text-sm"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {review.status === 'published' && (
                          <button 
                            onClick={() => handleStatusUpdate(review.id, 'pending')}
                            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-all font-semibold text-sm"
                          >
                            Unpublish
                          </button>
                        )}
                        <button 
                          onClick={() => openReplyModal(review)}
                          className="px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-all font-semibold text-sm"
                        >
                          Reply
                        </button>
                        <button 
                          onClick={() => handleStatusUpdate(review.id, 'flagged')}
                          className="px-4 py-2 border-2 border-orange-600 text-orange-600 rounded-lg hover:bg-orange-50 transition-all font-semibold text-sm"
                        >
                          Flag
                        </button>
                        <button 
                          onClick={() => handleDelete(review.id)}
                          className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-semibold text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-6 border-t-2 border-gray-200 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-6 py-3 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold"
                >
                  Previous
                </button>
                <span className="text-gray-700 font-semibold">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-6 py-3 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reply Modal */}
      {showReplyModal && currentReview && (
        <ReplyModal
          review={currentReview}
          onClose={() => {
            setShowReplyModal(false);
            setCurrentReview(null);
          }}
          onSuccess={() => {
            fetchReviews();
            setShowReplyModal(false);
            setCurrentReview(null);
          }}
        />
      )}
    </ManagementLayout>
  );
}

// Reply Modal Component
function ReplyModal({ review, onClose, onSuccess }: any) {
  const [reply, setReply] = useState(review.adminReply || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/reviews/${review.id}/reply`,
        { reply, adminId: 'admin-user', adminName: 'Admin' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onSuccess();
    } catch (error) {
      alert('Error submitting reply');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-2xl font-bold text-white">Reply to Review</h2>
          <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-2 transition-all">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Original Review */}
          <div className="bg-gray-50 rounded-2xl p-6 mb-6 border-2 border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-5 h-5 ${i < review.rating ? 'text-yellow-500' : 'text-gray-300'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="font-bold text-gray-900">{review.customerName}</span>
            </div>
            {review.title && (
              <h4 className="font-bold text-gray-900 mb-2">{review.title}</h4>
            )}
            <p className="text-gray-700">{review.comment}</p>
          </div>

          {/* Reply Form */}
          <form onSubmit={handleSubmit}>
            <label className="text-sm font-bold text-gray-700 mb-2 block">Your Reply</label>
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write your response to this review..."
              rows={6}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
            />
          </form>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-gray-50 border-t-2 border-gray-200 flex gap-3 justify-end sticky bottom-0">
          <button 
            onClick={onClose}
            className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-100 transition-all font-semibold"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={loading || !reply.trim()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 transition-all font-semibold"
          >
            {loading ? 'Submitting...' : 'Submit Reply'}
          </button>
        </div>
      </div>
    </div>
  );
}

