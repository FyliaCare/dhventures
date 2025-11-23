import { useState } from 'react';
import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Head from 'next/head';
import Link from 'next/link';

interface TrackingEvent {
  status: string;
  location: string;
  timestamp: string;
  description: string;
  isCompleted: boolean;
}

interface OrderTracking {
  orderNumber: string;
  status: 'processing' | 'shipped' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'cancelled';
  carrier: string;
  trackingNumber: string;
  estimatedDelivery: string;
  currentLocation: string;
  events: TrackingEvent[];
  orderDetails: {
    date: string;
    items: number;
    total: string;
  };
  shippingInfo: {
    from: string;
    to: string;
    service: string;
  };
}

export default function TrackOrder() {
  const { t } = useTranslation('common');
  const [trackingInput, setTrackingInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trackingData, setTrackingData] = useState<OrderTracking | null>(null);

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Simulate API call - replace with actual API endpoint
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock data - replace with actual API response
      const mockData: OrderTracking = {
        orderNumber: trackingInput,
        status: 'in_transit',
        carrier: 'DHL Express',
        trackingNumber: 'DHL' + trackingInput,
        estimatedDelivery: '2025-11-25',
        currentLocation: 'Accra, Ghana - Distribution Center',
        events: [
          {
            status: 'Order Placed',
            location: 'Guangzhou, China',
            timestamp: '2025-11-18 09:30 AM',
            description: 'Your order has been confirmed and is being prepared',
            isCompleted: true,
          },
          {
            status: 'Processing',
            location: 'Guangzhou, China',
            timestamp: '2025-11-18 02:45 PM',
            description: 'Items picked and packed for shipment',
            isCompleted: true,
          },
          {
            status: 'Shipped',
            location: 'Guangzhou Port, China',
            timestamp: '2025-11-19 10:20 AM',
            description: 'Package departed from origin facility',
            isCompleted: true,
          },
          {
            status: 'In Transit',
            location: 'Hong Kong Hub',
            timestamp: '2025-11-19 08:15 PM',
            description: 'Package in transit to destination country',
            isCompleted: true,
          },
          {
            status: 'Customs Clearance',
            location: 'Kotoka International Airport, Ghana',
            timestamp: '2025-11-21 11:30 AM',
            description: 'Package cleared customs successfully',
            isCompleted: true,
          },
          {
            status: 'In Transit',
            location: 'Accra, Ghana - Distribution Center',
            timestamp: '2025-11-21 03:45 PM',
            description: 'Package at local distribution center',
            isCompleted: true,
          },
          {
            status: 'Out for Delivery',
            location: 'Accra, Ghana',
            timestamp: 'Expected 2025-11-22',
            description: 'Package will be out for delivery',
            isCompleted: false,
          },
          {
            status: 'Delivered',
            location: 'Your Address',
            timestamp: 'Expected 2025-11-25',
            description: 'Package will be delivered',
            isCompleted: false,
          },
        ],
        orderDetails: {
          date: '2025-11-18',
          items: 3,
          total: 'GHS 450.00',
        },
        shippingInfo: {
          from: 'Guangzhou, China',
          to: 'Accra, Ghana',
          service: 'Express Shipping (5-7 days)',
        },
      };

      setTrackingData(mockData);
    } catch (err) {
      setError('Unable to track order. Please check your tracking number and try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: OrderTracking['status']) => {
    const colors = {
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      in_transit: 'bg-yellow-100 text-yellow-800',
      out_for_delivery: 'bg-orange-100 text-orange-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || colors.processing;
  };

  const getProgressPercentage = () => {
    if (!trackingData) return 0;
    const completed = trackingData.events.filter(e => e.isCompleted).length;
    return (completed / trackingData.events.length) * 100;
  };

  return (
    <>
      <Head>
        <title>Track Your Order - AFRIMall</title>
        <meta name="description" content="Track your order in real-time with AFRIMall. Get live updates on your package location and delivery status." />
      </Head>

      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Track Your Order</h1>
            <p className="text-lg text-gray-600">
              Enter your order number or tracking number to see real-time updates
            </p>
          </div>

          {/* Tracking Input Form */}
          <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
            <form onSubmit={handleTrackOrder} className="max-w-2xl mx-auto">
              <div className="flex gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    value={trackingInput}
                    onChange={(e) => setTrackingInput(e.target.value)}
                    placeholder="Enter Order Number or Tracking Number"
                    className="w-full px-6 py-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-4 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Tracking...
                    </span>
                  ) : (
                    'Track Order'
                  )}
                </button>
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  {error}
                </div>
              )}
            </form>

            {/* Quick Links */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="flex flex-wrap justify-center gap-4 text-sm">
                <Link href="/orders" className="text-primary-600 hover:text-primary-700 font-medium">
                  View All Orders →
                </Link>
                <span className="text-gray-300">|</span>
                <Link href="/help" className="text-primary-600 hover:text-primary-700 font-medium">
                  Need Help? →
                </Link>
                <span className="text-gray-300">|</span>
                <Link href="/contact" className="text-primary-600 hover:text-primary-700 font-medium">
                  Contact Support →
                </Link>
              </div>
            </div>
          </div>

          {/* Tracking Results */}
          {trackingData && (
            <div className="space-y-6">
              {/* Status Card */}
              <div className="bg-white rounded-xl shadow-sm p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Order #{trackingData.orderNumber}
                    </h2>
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${getStatusColor(trackingData.status)}`}>
                        {trackingData.status.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className="text-gray-600">
                        {trackingData.carrier} • {trackingData.trackingNumber}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600 mb-1">Estimated Delivery</div>
                    <div className="text-xl font-bold text-primary-600">
                      {new Date(trackingData.estimatedDelivery).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>{Math.round(getProgressPercentage())}% Complete</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${getProgressPercentage()}%` }}
                    ></div>
                  </div>
                </div>

                {/* Current Location */}
                <div className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-lg p-6 border border-primary-100">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-primary-700 mb-1">Current Location</div>
                      <div className="text-xl font-bold text-gray-900">{trackingData.currentLocation}</div>
                      <div className="text-sm text-gray-600 mt-1">
                        Last updated: {new Date().toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {/* Order Details */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    Order Details
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order Date:</span>
                      <span className="font-medium text-gray-900">{trackingData.orderDetails.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Items:</span>
                      <span className="font-medium text-gray-900">{trackingData.orderDetails.items} items</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total:</span>
                      <span className="font-bold text-primary-600">{trackingData.orderDetails.total}</span>
                    </div>
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                    </svg>
                    Shipping Info
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="text-gray-600 mb-1">From:</div>
                      <div className="font-medium text-gray-900">{trackingData.shippingInfo.from}</div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1">To:</div>
                      <div className="font-medium text-gray-900">{trackingData.shippingInfo.to}</div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1">Service:</div>
                      <div className="font-medium text-gray-900">{trackingData.shippingInfo.service}</div>
                    </div>
                  </div>
                </div>

                {/* Carrier Info */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Carrier Info
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="text-gray-600 mb-1">Carrier:</div>
                      <div className="font-bold text-gray-900">{trackingData.carrier}</div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1">Tracking Number:</div>
                      <div className="font-mono font-medium text-gray-900 bg-gray-50 px-2 py-1 rounded">
                        {trackingData.trackingNumber}
                      </div>
                    </div>
                    <button className="w-full mt-2 py-2 px-4 bg-primary-50 text-primary-700 font-medium rounded-lg hover:bg-primary-100 transition-colors text-xs">
                      Track on Carrier Website →
                    </button>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-white rounded-xl shadow-sm p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-8">Tracking History</h3>
                <div className="relative">
                  {/* Vertical Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>

                  {/* Events */}
                  <div className="space-y-8">
                    {trackingData.events.map((event, index) => (
                      <div key={index} className="relative flex gap-6">
                        {/* Icon */}
                        <div className="relative z-10 flex-shrink-0">
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center ${
                              event.isCompleted
                                ? 'bg-primary-600 shadow-lg shadow-primary-600/30'
                                : 'bg-gray-200'
                            }`}
                          >
                            {event.isCompleted ? (
                              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : (
                              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 pb-8">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className={`text-lg font-bold ${event.isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                                {event.status}
                              </h4>
                              <p className={`text-sm ${event.isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>
                                {event.location}
                              </p>
                            </div>
                            <span className={`text-sm font-medium ${event.isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>
                              {event.timestamp}
                            </span>
                          </div>
                          <p className={`text-sm ${event.isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
                            {event.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Support Section */}
              <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl shadow-sm p-8 text-white">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Need Help with Your Order?</h3>
                    <p className="text-primary-100">
                      Our support team is available 24/7 to assist you with any questions.
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <Link
                      href="/contact"
                      className="px-6 py-3 bg-white text-primary-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      Contact Support
                    </Link>
                    <Link
                      href="/help"
                      className="px-6 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
                    >
                      View FAQ
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info Cards (shown when no tracking data) */}
          {!trackingData && (
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <div className="bg-white rounded-xl shadow-sm p-6 text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Real-Time Updates</h3>
                <p className="text-sm text-gray-600">
                  Get instant notifications about your package location and delivery status
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Secure Tracking</h3>
                <p className="text-sm text-gray-600">
                  Your order information is protected with enterprise-grade security
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">24/7 Support</h3>
                <p className="text-sm text-gray-600">
                  Our customer support team is always ready to help with your delivery
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'en', ['common'])),
    },
  };
};
