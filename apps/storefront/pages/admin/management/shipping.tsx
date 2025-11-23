import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';
import io, { Socket } from 'socket.io-client';

interface Shipment {
  id: string;
  trackingNumber: string;
  orderId: string;
  customerId: string;
  status: 'pending' | 'label_created' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed' | 'returned' | 'cancelled';
  carrier: string;
  origin: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode?: string;
    country: string;
  };
  destination: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode?: string;
    country: string;
  };
  weight: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  declaredValue: number;
  packageContents?: string;
  shippingCost: number;
  insuranceCost: number;
  totalCost: number;
  serviceLevel: 'standard' | 'express' | 'same_day' | 'economy';
  signatureRequired: boolean;
  insuranceEnabled: boolean;
  notificationEnabled: boolean;
  trackingEvents: TrackingEvent[];
  estimatedDelivery: string;
  actualDelivery?: string;
  pickupDate?: string;
  labelUrl?: string;
  labelFormat?: 'pdf' | 'png' | 'zpl';
  deliveryInstructions?: string;
  pickupInstructions?: string;
  createdAt: string;
  updatedAt: string;
}

interface TrackingEvent {
  id: string;
  status: string;
  location: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

interface Statistics {
  totalShipments: number;
  inTransit: number;
  deliveredToday: number;
  pendingPickup: number;
  failed: number;
  onTimeDelivery: number;
}

interface RateQuote {
  carrier: string;
  serviceLevel: string;
  cost: number;
  estimatedDays: number;
  currency: string;
  features: string[];
}

export default function ShippingPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [filteredShipments, setFilteredShipments] = useState<Shipment[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    totalShipments: 0,
    inTransit: 0,
    deliveredToday: 0,
    pendingPickup: 0,
    failed: 0,
    onTimeDelivery: 0,
  });
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCarrier, setFilterCarrier] = useState('all');
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRatesModal, setShowRatesModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    fetchShipments();
    fetchStatistics();
    initializeWebSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    applyFilters();
  }, [shipments, search, filterStatus, filterCarrier]);

  const initializeWebSocket = () => {
    const token = localStorage.getItem('token');
    
    socketRef.current = io(`${process.env.NEXT_PUBLIC_API_URL}/shipments`, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current.on('connect', () => {
      console.log('🔌 Connected to shipping WebSocket');
    });

    socketRef.current.on('trackingUpdate', (data: { trackingNumber: string; data: Shipment }) => {
      console.log('📦 Tracking update received:', data);
      
      // Update shipment in list
      setShipments(prev => 
        prev.map(s => s.trackingNumber === data.trackingNumber ? data.data : s)
      );
      
      // Update selected shipment if it matches
      if (selectedShipment?.trackingNumber === data.trackingNumber) {
        setSelectedShipment(data.data);
      }
      
      // Show notification
      showNotification(`Shipment ${data.trackingNumber} updated`, 'info');
    });

    socketRef.current.on('shipmentNotification', (data: any) => {
      console.log('🔔 Shipment notification:', data);
      showNotification(data.notification.message, data.notification.type);
    });

    socketRef.current.on('disconnect', () => {
      console.log('🔌 Disconnected from shipping WebSocket');
    });
  };

  const fetchShipments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/shipments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const shipmentsData = response.data.shipments || response.data || [];
      setShipments(shipmentsData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching shipments:', error);
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/shipments/stats/summary`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...shipments];

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(s => 
        s.trackingNumber.toLowerCase().includes(searchLower) ||
        s.orderId.toLowerCase().includes(searchLower) ||
        s.destination.name.toLowerCase().includes(searchLower) ||
        s.destination.city.toLowerCase().includes(searchLower)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(s => s.status === filterStatus);
    }

    if (filterCarrier !== 'all') {
      filtered = filtered.filter(s => s.carrier === filterCarrier);
    }

    setFilteredShipments(filtered);
    setCurrentPage(1);
  };

  const handleTrackShipment = async (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setShowTrackingModal(true);
    
    // Subscribe to real-time updates for this shipment
    if (socketRef.current) {
      socketRef.current.emit('subscribeTracking', { trackingNumber: shipment.trackingNumber });
    }
    
    // Fetch latest tracking info
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/shipments/track/${shipment.trackingNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSelectedShipment(response.data);
    } catch (error) {
      console.error('Error fetching tracking info:', error);
    }
  };

  const handleDownloadLabel = async (shipmentId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/shipments/${shipmentId}/label?format=pdf`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      window.open(response.data.labelUrl, '_blank');
      showNotification('Label downloaded successfully', 'success');
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Error downloading label', 'error');
    }
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    // TODO: Integrate with Toast notification system
    console.log(`[${type.toUpperCase()}] ${message}`);
  };

  const paginatedShipments = filteredShipments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredShipments.length / itemsPerPage);

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
        </div>
      </ManagementLayout>
    );
  }

  return (
    <ManagementLayout>
      <Head>
        <title>Shipping Management | Afri-Mall Admin</title>
      </Head>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Shipping Management</h1>
            <p className="text-gray-600 mt-1">Track and manage all shipments with real-time updates</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowRatesModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Calculate Rates
            </button>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Shipment
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white border-2 border-blue-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Total Shipments</p>
                <p className="text-3xl font-bold mt-2">{statistics.totalShipments}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white border-2 border-indigo-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">In Transit</p>
                <p className="text-3xl font-bold mt-2">{statistics.inTransit}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white border-2 border-green-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Delivered Today</p>
                <p className="text-3xl font-bold mt-2">{statistics.deliveredToday}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl p-6 text-white border-2 border-yellow-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Pending Pickup</p>
                <p className="text-3xl font-bold mt-2">{statistics.pendingPickup}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 text-white border-2 border-red-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Failed/Returned</p>
                <p className="text-3xl font-bold mt-2">{statistics.failed}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white border-2 border-purple-300 shadow-lg transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">On-Time Rate</p>
                <p className="text-3xl font-bold mt-2">{statistics.onTimeDelivery}%</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="text-sm font-bold text-gray-700 mb-2 block">Search</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tracking #, Order #, Customer..." 
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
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
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                <option value="all">🔵 All Statuses</option>
                <option value="pending">⏳ Pending</option>
                <option value="label_created">🏷️ Label Created</option>
                <option value="picked_up">📦 Picked Up</option>
                <option value="in_transit">⚡ In Transit</option>
                <option value="out_for_delivery">🚚 Out for Delivery</option>
                <option value="delivered">✅ Delivered</option>
                <option value="failed">❌ Failed</option>
                <option value="returned">🔄 Returned</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Carrier</label>
              <select 
                value={filterCarrier}
                onChange={(e) => setFilterCarrier(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                <option value="all">All Carriers</option>
                <option value="DHL Ghana">DHL Ghana</option>
                <option value="FedEx">FedEx</option>
                <option value="UPS">UPS</option>
                <option value="Ghana Post">Ghana Post</option>
                <option value="Speedaf">Speedaf</option>
              </select>
            </div>
          </div>
        </div>

        {/* Shipments Table */}
        <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Tracking Info</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Route</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Carrier</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">ETA</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paginatedShipments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                        </svg>
                        <p className="text-gray-500 font-semibold">No shipments found</p>
                        <p className="text-gray-400 text-sm">Try adjusting your filters or create a new shipment</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedShipments.map((shipment) => (
                    <tr key={shipment.id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-mono text-sm font-bold text-blue-600">{shipment.trackingNumber}</p>
                          <p className="text-xs text-gray-500">Order: {shipment.orderId}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-900">{shipment.destination.name}</p>
                          <p className="text-xs text-gray-500">{shipment.destination.phone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">{shipment.origin.city}</span>
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                          </svg>
                          <span className="text-sm font-semibold text-gray-900">{shipment.destination.city}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 uppercase flex items-center gap-1 w-fit ${getStatusColor(shipment.status)}`}>
                          {getStatusIcon(shipment.status)}
                          {shipment.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-700">{shipment.carrier}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{new Date(shipment.estimatedDelivery).toLocaleDateString()}</p>
                          <p className="text-xs text-gray-500">{new Date(shipment.estimatedDelivery).toLocaleTimeString()}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleTrackShipment(shipment)}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all text-sm font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                          >
                            Track
                          </button>
                          {shipment.labelUrl && (
                            <button 
                              onClick={() => handleDownloadLabel(shipment.id)}
                              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all text-sm font-semibold"
                            >
                              Label
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t-2 border-gray-200 flex justify-between items-center">
              <p className="text-sm text-gray-600">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredShipments.length)} of {filteredShipments.length} shipments
              </p>
              <div className="flex gap-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border-2 border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-all font-semibold text-gray-700"
                >
                  Previous
                </button>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border-2 border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-all font-semibold text-gray-700"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showTrackingModal && selectedShipment && (
        <TrackingModal 
          shipment={selectedShipment} 
          onClose={() => { 
            setShowTrackingModal(false); 
            setSelectedShipment(null);
            // Unsubscribe from updates
            if (socketRef.current && selectedShipment) {
              socketRef.current.emit('unsubscribeTracking', { trackingNumber: selectedShipment.trackingNumber });
            }
          }} 
        />
      )}

      {showCreateModal && (
        <CreateShipmentModal 
          onClose={() => setShowCreateModal(false)} 
          onSuccess={() => { fetchShipments(); fetchStatistics(); }} 
        />
      )}

      {showRatesModal && (
        <RatesCalculatorModal 
          onClose={() => setShowRatesModal(false)} 
        />
      )}
    </ManagementLayout>
  );
}

// Component implementations continued in next part...
function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-800 border-gray-200',
    label_created: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    picked_up: 'bg-blue-100 text-blue-800 border-blue-200',
    in_transit: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    out_for_delivery: 'bg-purple-100 text-purple-800 border-purple-200',
    delivered: 'bg-green-100 text-green-800 border-green-200',
    failed: 'bg-red-100 text-red-800 border-red-200',
    returned: 'bg-orange-100 text-orange-800 border-orange-200',
    cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
  };
  return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
}

function getStatusIcon(status: string) {
  const icons: Record<string, JSX.Element> = {
    pending: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    label_created: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    ),
    picked_up: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
      </svg>
    ),
    in_transit: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    out_for_delivery: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
      </svg>
    ),
    delivered: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    failed: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    returned: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
      </svg>
    ),
    cancelled: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  };
  return icons[status] || icons.pending;
}

function TrackingModal({ shipment, onClose }: { shipment: Shipment; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto pt-8 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold mb-1">Track Shipment</h2>
              <p className="text-blue-100 font-mono">{shipment.trackingNumber}</p>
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
          {/* Current Status */}
          <div className={`rounded-2xl p-6 border-2 ${getStatusColor(shipment.status)}`}>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                {getStatusIcon(shipment.status)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold uppercase tracking-wide mb-1">Current Status</p>
                <p className="text-2xl font-bold capitalize">{shipment.status.replace('_', ' ')}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold mb-1">ETA</p>
                <p className="text-lg font-bold">{new Date(shipment.estimatedDelivery).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Customer Info</h3>
              <div className="space-y-2">
                <p className="text-sm"><span className="font-semibold">Name:</span> {shipment.destination.name}</p>
                <p className="text-sm"><span className="font-semibold">Phone:</span> {shipment.destination.phone}</p>
                <p className="text-sm"><span className="font-semibold">Address:</span> {shipment.destination.address}, {shipment.destination.city}</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Shipment Info</h3>
              <div className="space-y-2">
                <p className="text-sm"><span className="font-semibold">Carrier:</span> {shipment.carrier}</p>
                <p className="text-sm"><span className="font-semibold">Weight:</span> {shipment.weight.toFixed(2)} kg</p>
                <p className="text-sm"><span className="font-semibold">Cost:</span> GHS {shipment.totalCost.toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Tracking Timeline</h3>
            <div className="space-y-4">
              {shipment.trackingEvents.map((event, index) => (
                <div key={event.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${index === 0 ? 'bg-green-500 text-white' : 'bg-white border-2 border-green-500 text-green-600'}`}>
                      {index === 0 ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <span className="text-sm font-bold">{shipment.trackingEvents.length - index}</span>
                      )}
                    </div>
                    {index < shipment.trackingEvents.length - 1 && (
                      <div className="w-0.5 h-full bg-green-300 mt-2"></div>
                    )}
                  </div>
                  <div className="flex-1 pb-8">
                    <p className="font-bold text-gray-900">{event.status}</p>
                    <p className="text-sm text-gray-600">{event.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                      <span>{event.location}</span>
                      <span>{new Date(event.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-gray-50 border-t-2 border-gray-200 rounded-b-3xl flex justify-end">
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

function CreateShipmentModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    orderId: '',
    carrier: 'DHL Ghana',
    originName: '',
    originPhone: '',
    originAddress: '',
    originCity: '',
    originState: '',
    originCountry: 'Ghana',
    destName: '',
    destPhone: '',
    destAddress: '',
    destCity: '',
    destState: '',
    destCountry: 'Ghana',
    weight: '',
    serviceLevel: 'standard',
    signatureRequired: false,
    insuranceEnabled: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/shipments`, 
        {
          orderId: formData.orderId,
          carrier: formData.carrier,
          origin: {
            name: formData.originName,
            phone: formData.originPhone,
            address: formData.originAddress,
            city: formData.originCity,
            state: formData.originState,
            country: formData.originCountry,
          },
          destination: {
            name: formData.destName,
            phone: formData.destPhone,
            address: formData.destAddress,
            city: formData.destCity,
            state: formData.destState,
            country: formData.destCountry,
          },
          weight: parseFloat(formData.weight),
          serviceLevel: formData.serviceLevel,
          signatureRequired: formData.signatureRequired,
          insuranceEnabled: formData.insuranceEnabled,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Shipment created successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error creating shipment');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl my-8 transform transition-all">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Create New Shipment</h2>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all"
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
              <label className="text-sm font-bold text-gray-700 mb-2 block">Order ID *</label>
              <input 
                type="text" 
                value={formData.orderId}
                onChange={(e) => setFormData({...formData, orderId: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500" 
                required
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Carrier *</label>
              <select
                value={formData.carrier}
                onChange={(e) => setFormData({...formData, carrier: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
              >
                <option value="DHL Ghana">DHL Ghana</option>
                <option value="FedEx">FedEx</option>
                <option value="UPS">UPS</option>
                <option value="Ghana Post">Ghana Post</option>
                <option value="Speedaf">Speedaf</option>
              </select>
            </div>
          </div>

          {/* Origin */}
          <div className="border-2 border-gray-200 rounded-xl p-4">
            <h3 className="text-lg font-bold mb-4">Origin Address</h3>
            <div className="grid grid-cols-2 gap-4">
              <input 
                type="text" 
                placeholder="Contact Name *"
                value={formData.originName}
                onChange={(e) => setFormData({...formData, originName: e.target.value})}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
              <input 
                type="tel" 
                placeholder="Phone *"
                value={formData.originPhone}
                onChange={(e) => setFormData({...formData, originPhone: e.target.value})}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
              <input 
                type="text" 
                placeholder="Address *"
                value={formData.originAddress}
                onChange={(e) => setFormData({...formData, originAddress: e.target.value})}
                className="col-span-2 px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
              <input 
                type="text" 
                placeholder="City *"
                value={formData.originCity}
                onChange={(e) => setFormData({...formData, originCity: e.target.value})}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
              <input 
                type="text" 
                placeholder="State/Region *"
                value={formData.originState}
                onChange={(e) => setFormData({...formData, originState: e.target.value})}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
            </div>
          </div>

          {/* Destination */}
          <div className="border-2 border-gray-200 rounded-xl p-4">
            <h3 className="text-lg font-bold mb-4">Destination Address</h3>
            <div className="grid grid-cols-2 gap-4">
              <input 
                type="text" 
                placeholder="Contact Name *"
                value={formData.destName}
                onChange={(e) => setFormData({...formData, destName: e.target.value})}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
              <input 
                type="tel" 
                placeholder="Phone *"
                value={formData.destPhone}
                onChange={(e) => setFormData({...formData, destPhone: e.target.value})}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
              <input 
                type="text" 
                placeholder="Address *"
                value={formData.destAddress}
                onChange={(e) => setFormData({...formData, destAddress: e.target.value})}
                className="col-span-2 px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
              <input 
                type="text" 
                placeholder="City *"
                value={formData.destCity}
                onChange={(e) => setFormData({...formData, destCity: e.target.value})}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
              <input 
                type="text" 
                placeholder="State/Region *"
                value={formData.destState}
                onChange={(e) => setFormData({...formData, destState: e.target.value})}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
            </div>
          </div>

          {/* Package Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Weight (kg) *</label>
              <input 
                type="number" 
                step="0.1"
                value={formData.weight}
                onChange={(e) => setFormData({...formData, weight: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl" 
                required
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Service Level</label>
              <select
                value={formData.serviceLevel}
                onChange={(e) => setFormData({...formData, serviceLevel: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
              >
                <option value="economy">Economy</option>
                <option value="standard">Standard</option>
                <option value="express">Express</option>
                <option value="same_day">Same Day</option>
              </select>
            </div>
          </div>

          {/* Options */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={formData.signatureRequired}
                onChange={(e) => setFormData({...formData, signatureRequired: e.target.checked})}
                className="w-5 h-5"
              />
              <span className="font-semibold">Signature Required</span>
            </label>
            <label className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={formData.insuranceEnabled}
                onChange={(e) => setFormData({...formData, insuranceEnabled: e.target.checked})}
                className="w-5 h-5"
              />
              <span className="font-semibold">Insurance</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 font-semibold shadow-lg"
            >
              {isSubmitting ? 'Creating...' : 'Create Shipment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RatesCalculatorModal({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({
    originCity: '',
    originState: '',
    originCountry: 'Ghana',
    destCity: '',
    destState: '',
    destCountry: 'Ghana',
    weight: '',
  });
  const [rates, setRates] = useState<RateQuote[]>([]);
  const [loading, setLoading] = useState(false);

  const calculateRates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/shipments/calculate-rates`, 
        {
          origin: {
            city: formData.originCity,
            state: formData.originState,
            country: formData.originCountry,
          },
          destination: {
            city: formData.destCity,
            state: formData.destState,
            country: formData.destCountry,
          },
          weight: parseFloat(formData.weight),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setRates(response.data);
    } catch (error) {
      alert('Error calculating rates');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl transform transition-all">
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 px-8 py-6 text-white rounded-t-3xl">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Calculate Shipping Rates</h2>
            <button 
              onClick={onClose} 
              className="text-white hover:bg-white/20 rounded-xl p-2 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Origin City *</label>
              <input 
                type="text" 
                value={formData.originCity}
                onChange={(e) => setFormData({...formData, originCity: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl" 
                placeholder="Accra"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Origin State *</label>
              <input 
                type="text" 
                value={formData.originState}
                onChange={(e) => setFormData({...formData, originState: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl" 
                placeholder="Greater Accra"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Destination City *</label>
              <input 
                type="text" 
                value={formData.destCity}
                onChange={(e) => setFormData({...formData, destCity: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl" 
                placeholder="Kumasi"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Destination State *</label>
              <input 
                type="text" 
                value={formData.destState}
                onChange={(e) => setFormData({...formData, destState: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl" 
                placeholder="Ashanti"
              />
            </div>
            <div className="col-span-2">
              <label className="text-sm font-bold text-gray-700 mb-2 block">Weight (kg) *</label>
              <input 
                type="number" 
                step="0.1"
                value={formData.weight}
                onChange={(e) => setFormData({...formData, weight: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl" 
                placeholder="2.5"
              />
            </div>
          </div>

          <button 
            onClick={calculateRates}
            disabled={loading}
            className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 font-semibold shadow-lg disabled:opacity-50"
          >
            {loading ? 'Calculating...' : 'Calculate Rates'}
          </button>

          {rates.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-bold">Available Rates</h3>
              {rates.map((rate, index) => (
                <div key={index} className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border-2 border-purple-100">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold text-gray-900">{rate.carrier}</p>
                      <p className="text-sm text-gray-600">{rate.serviceLevel} • {rate.estimatedDays} days</p>
                      <p className="text-xs text-gray-500 mt-1">{rate.features.join(' • ')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-purple-600">{rate.currency} {rate.cost.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-8 py-6 bg-gray-50 border-t-2 border-gray-200 rounded-b-3xl flex justify-end">
          <button 
            onClick={onClose} 
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// Modal components will be added in the next message due to size limits
export { };