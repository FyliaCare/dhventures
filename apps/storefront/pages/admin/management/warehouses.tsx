import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';

interface Warehouse {
  id: string;
  code: string;
  name: string;
  type: 'fulfillment' | 'distribution' | 'retail';
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string;
  email: string;
  is_active: boolean;
  priority: number;
  created_at: string;
  updated_at: string;
  inventory?: InventoryRecord[];
}

interface InventoryRecord {
  id: string;
  sku: string;
  quantity_on_hand: number;
  quantity_reserved: number;
  quantity_available: number;
  cost_per_unit: number;
}

interface Statistics {
  totalWarehouses: number;
  activeWarehouses: number;
  totalCapacity: number;
  totalUtilization: number;
  fulfillmentCenters: number;
  distributionCenters: number;
}

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [filteredWarehouses, setFilteredWarehouses] = useState<Warehouse[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    totalWarehouses: 0,
    activeWarehouses: 0,
    totalCapacity: 0,
    totalUtilization: 0,
    fulfillmentCenters: 0,
    distributionCenters: 0,
  });
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9; // 3x3 grid

  useEffect(() => {
    fetchWarehouses();
  }, []);

  useEffect(() => {
    applyFilters();
    calculateStatistics();
  }, [warehouses, search, filterType, filterStatus]);

  const fetchWarehouses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_INVENTORY_URL}/warehouses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const warehousesData = response.data.data || [];
      setWarehouses(warehousesData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      // Use mock data
      const mockWarehouses: Warehouse[] = [
        {
          id: '1',
          code: 'GH-ACC-01',
          name: 'Accra Main Shop',
          type: 'fulfillment',
          address_line1: '123 Liberation Road',
          city: 'Accra',
          state: 'Greater Accra',
          postal_code: '00233',
          country: 'Ghana',
          phone: '+233 20 123 4567',
          email: 'accra@afrimall.com',
          is_active: true,
          priority: 1,
          created_at: '2024-01-15T08:00:00Z',
          updated_at: '2024-11-20T10:00:00Z',
        },
        {
          id: '2',
          code: 'GH-KUM-01',
          name: 'Kumasi Distribution Center',
          type: 'distribution',
          address_line1: '45 Asafo Road',
          city: 'Kumasi',
          state: 'Ashanti',
          postal_code: '00233',
          country: 'Ghana',
          phone: '+233 32 234 5678',
          email: 'kumasi@afrimall.com',
          is_active: true,
          priority: 2,
          created_at: '2024-02-20T08:00:00Z',
          updated_at: '2024-11-20T09:30:00Z',
        },
        {
          id: '3',
          code: 'GH-TAK-01',
          name: 'Takoradi Fulfillment Hub',
          type: 'fulfillment',
          address_line1: '78 Harbour Road',
          city: 'Takoradi',
          state: 'Western',
          postal_code: '00233',
          country: 'Ghana',
          phone: '+233 31 345 6789',
          email: 'takoradi@afrimall.com',
          is_active: true,
          priority: 3,
          created_at: '2024-03-10T08:00:00Z',
          updated_at: '2024-11-19T14:00:00Z',
        },
      ];
      setWarehouses(mockWarehouses);
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    const filtered = filteredWarehouses.length > 0 ? filteredWarehouses : warehouses;
    const total = filtered.length;
    const active = filtered.filter(w => w.is_active).length;
    const fulfillment = filtered.filter(w => w.type === 'fulfillment').length;
    const distribution = filtered.filter(w => w.type === 'distribution').length;
    
    setStatistics({
      totalWarehouses: total,
      activeWarehouses: active,
      totalCapacity: total * 10000, // Mock capacity
      totalUtilization: 0.72, // Mock 72% utilization
      fulfillmentCenters: fulfillment,
      distributionCenters: distribution,
    });
  };

  const applyFilters = () => {
    let filtered = [...warehouses];
    
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(warehouse => 
        warehouse.name.toLowerCase().includes(searchLower) ||
        warehouse.code.toLowerCase().includes(searchLower) ||
        warehouse.city.toLowerCase().includes(searchLower) ||
        warehouse.state.toLowerCase().includes(searchLower)
      );
    }
    
    if (filterType !== 'all') {
      filtered = filtered.filter(warehouse => warehouse.type === filterType);
    }
    
    if (filterStatus !== 'all') {
      const isActive = filterStatus === 'active';
      filtered = filtered.filter(warehouse => warehouse.is_active === isActive);
    }
    
    setFilteredWarehouses(filtered);
  };

  const handleViewDetails = async (warehouse: Warehouse) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_INVENTORY_URL}/warehouses/${warehouse.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedWarehouse(response.data);
      setShowDetailsModal(true);
    } catch (error) {
      setSelectedWarehouse(warehouse);
      setShowDetailsModal(true);
    }
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      fulfillment: 'bg-blue-100 text-blue-800 border-blue-200',
      distribution: 'bg-purple-100 text-purple-800 border-purple-200',
      retail: 'bg-green-100 text-green-800 border-green-200',
    };
    return colors[type] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, JSX.Element> = {
      fulfillment: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      distribution: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      ),
      retail: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
    };
    return icons[type] || icons.fulfillment;
  };

  const totalPages = Math.ceil(filteredWarehouses.length / itemsPerPage);
  const paginatedWarehouses = filteredWarehouses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <ManagementLayout>
      <Head><title>Shop Management | DH Ventures Admin</title></Head>
      <div className="p-8 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Shop Management</h1>
            <p className="text-gray-600">Manage shop locations and inventory operations</p>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Shop
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-indigo-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Total Shops</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.totalWarehouses}</p>
            <p className="text-sm text-cyan-600 font-medium mt-2">{statistics.activeWarehouses} active</p>
          </div>
          
          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-blue-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Fulfillment Centers</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.fulfillmentCenters}</p>
            <p className="text-sm text-blue-600 font-medium mt-2">Primary operations</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-purple-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Distribution Centers</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.distributionCenters}</p>
            <p className="text-sm text-purple-600 font-medium mt-2">Regional hubs</p>
          </div>

          <div className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-green-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">Capacity Utilization</p>
            <p className="text-3xl font-bold text-gray-900">{(statistics.totalUtilization * 100).toFixed(0)}%</p>
            <p className="text-sm text-green-600 font-medium mt-2">Optimal range</p>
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
                  placeholder="Search by name, code, city, state..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
                />
              </div>
            </div>
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)} 
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
            >
              <option value="all">All Types</option>
              <option value="fulfillment">📦 Fulfillment</option>
              <option value="distribution">🚚 Distribution</option>
              <option value="retail">🏪 Retail</option>
            </select>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)} 
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
            >
              <option value="all">All Status</option>
              <option value="active">✅ Active</option>
              <option value="inactive">⏸️ Inactive</option>
            </select>
          </div>
        </div>

        {/* Warehouses Grid */}
        <div className="mb-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600 mb-4"></div>
              <p className="text-gray-600 font-medium">Loading shops...</p>
            </div>
          ) : paginatedWarehouses.length === 0 ? (
            <div className="bg-white border-2 border-gray-100 rounded-2xl p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <p className="text-gray-900 font-semibold text-xl mb-2">No shops found</p>
              <p className="text-gray-500 mb-6">Try adjusting your filters or add a new shop</p>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all inline-flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Shop
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedWarehouses.map(warehouse => {
                const utilization = Math.floor(Math.random() * 40) + 60; // Mock 60-100%
                return (
                  <div key={warehouse.id} className="group bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-indigo-200 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 ${warehouse.type === 'fulfillment' ? 'bg-gradient-to-br from-blue-500 to-cyan-500' : warehouse.type === 'distribution' ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-gradient-to-br from-green-500 to-emerald-500'} rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                          {getTypeIcon(warehouse.type)}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{warehouse.name}</h3>
                          <p className="text-xs font-mono font-semibold text-gray-500">{warehouse.code}</p>
                        </div>
                      </div>
                      <span className={`inline-flex px-2.5 py-1 text-xs font-bold rounded-lg border-2 ${warehouse.is_active ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                        {warehouse.is_active ? '✓ Active' : '⏸ Inactive'}
                      </span>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-start gap-2 text-sm">
                        <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <div>
                          <p className="text-gray-900 font-medium">{warehouse.address_line1}</p>
                          <p className="text-gray-600">{warehouse.city}, {warehouse.state} {warehouse.postal_code}</p>
                          <p className="text-gray-500">{warehouse.country}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className="text-gray-700 font-medium">{warehouse.phone}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span className="text-gray-700 font-medium">{warehouse.email}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between items-center text-sm mb-2">
                        <span className="text-gray-600 font-semibold">Capacity Utilization</span>
                        <span className="font-bold text-gray-900">{utilization}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-3 rounded-full transition-all ${
                            utilization > 90 ? 'bg-gradient-to-r from-red-500 to-orange-500' : 
                            utilization > 75 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 
                            'bg-gradient-to-r from-green-500 to-emerald-500'
                          }`}
                          style={{ width: `${utilization}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t-2 border-gray-100">
                      <span className={`inline-flex px-3 py-1.5 text-xs font-bold rounded-lg border-2 capitalize ${getTypeColor(warehouse.type)}`}>
                        {warehouse.type}
                      </span>
                      <span className="text-xs text-gray-500 ml-3">Priority: {warehouse.priority}</span>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <button 
                        onClick={() => handleViewDetails(warehouse)}
                        className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                      >
                        View Details
                      </button>
                      <button className="px-4 py-2.5 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold hover:border-gray-400">
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white border-2 border-gray-100 rounded-2xl px-6 py-4 flex items-center justify-between shadow-lg">
            <div className="text-sm font-semibold text-gray-700">
              Page {currentPage} of {totalPages} ({filteredWarehouses.length} shops)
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

      {/* Warehouse Details Modal */}
      {showDetailsModal && selectedWarehouse && (
        <WarehouseDetailsModal warehouse={selectedWarehouse} onClose={() => { setShowDetailsModal(false); setSelectedWarehouse(null); }} />
      )}

      {/* Create Warehouse Modal */}
      {showCreateModal && (
        <CreateWarehouseModal onClose={() => setShowCreateModal(false)} onCreate={fetchWarehouses} />
      )}
    </ManagementLayout>
  );
}

function WarehouseDetailsModal({ warehouse, onClose }: { warehouse: Warehouse; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto pt-8 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold mb-1">{warehouse.name}</h2>
              <p className="text-indigo-100 font-mono font-semibold">{warehouse.code}</p>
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
          {/* Basic Info */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Warehouse Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Type</p>
                <p className="text-sm font-bold text-gray-900 capitalize">{warehouse.type}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Status</p>
                <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-lg ${warehouse.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  {warehouse.is_active ? '✓ Active' : '⏸ Inactive'}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Priority</p>
                <p className="text-sm font-bold text-gray-900">{warehouse.priority}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Code</p>
                <p className="text-sm font-mono font-bold text-gray-900">{warehouse.code}</p>
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Location Address
            </h3>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-900">{warehouse.address_line1}</p>
              {warehouse.address_line2 && <p className="text-sm text-gray-700">{warehouse.address_line2}</p>}
              <p className="text-sm text-gray-700">{warehouse.city}, {warehouse.state} {warehouse.postal_code}</p>
              <p className="text-sm font-semibold text-gray-900">{warehouse.country}</p>
            </div>
          </div>

          {/* Contact */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Contact Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Phone</p>
                <p className="text-sm font-bold text-gray-900">{warehouse.phone}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Email</p>
                <p className="text-sm font-bold text-gray-900">{warehouse.email}</p>
              </div>
            </div>
          </div>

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
                <p className="text-sm font-medium text-gray-900">{new Date(warehouse.created_at).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Last Updated</p>
                <p className="text-sm font-medium text-gray-900">{new Date(warehouse.updated_at).toLocaleString()}</p>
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
          <button className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
            Edit Warehouse
          </button>
        </div>
      </div>
    </div>
  );
}

function CreateWarehouseModal({ onClose, onCreate }: { onClose: () => void; onCreate: () => void }) {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'fulfillment',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'Ghana',
    phone: '',
    email: '',
    priority: 1,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.NEXT_PUBLIC_INVENTORY_URL}/warehouses`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      onCreate();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error creating warehouse');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Create New Warehouse</h2>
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
              <label className="text-sm font-bold text-gray-700 mb-2 block">Warehouse Code *</label>
              <input 
                type="text" 
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono" 
                placeholder="GH-ACC-01"
                required
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Warehouse Name *</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
                placeholder="Accra Main Warehouse"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Type *</label>
              <select 
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value as any})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                required
              >
                <option value="fulfillment">Fulfillment Center</option>
                <option value="distribution">Distribution Center</option>
                <option value="retail">Retail Location</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Priority *</label>
              <input 
                type="number" 
                min="1"
                value={formData.priority}
                onChange={(e) => setFormData({...formData, priority: parseInt(e.target.value)})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 mb-2 block">Address Line 1 *</label>
            <input 
              type="text" 
              value={formData.address_line1}
              onChange={(e) => setFormData({...formData, address_line1: e.target.value})}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
              placeholder="123 Liberation Road"
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 mb-2 block">Address Line 2</label>
            <input 
              type="text" 
              value={formData.address_line2}
              onChange={(e) => setFormData({...formData, address_line2: e.target.value})}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
              placeholder="Building/Suite"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">City *</label>
              <input 
                type="text" 
                value={formData.city}
                onChange={(e) => setFormData({...formData, city: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
                required
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">State *</label>
              <input 
                type="text" 
                value={formData.state}
                onChange={(e) => setFormData({...formData, state: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
                required
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Postal Code *</label>
              <input 
                type="text" 
                value={formData.postal_code}
                onChange={(e) => setFormData({...formData, postal_code: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Phone *</label>
              <input 
                type="tel" 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
                placeholder="+233 20 123 4567"
                required
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Email *</label>
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
                placeholder="warehouse@afrimall.com"
                required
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
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Creating...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Create Warehouse
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

