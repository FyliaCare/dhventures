import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';
import axios from 'axios';

interface AnalyticsData {
  totalValue: number;
  valueChange: number;
  turnoverRate: number;
  turnoverChange: number;
  stockAccuracy: number;
  accuracyChange: number;
  avgDaysToSell: number;
  daysChange: number;
}

export default function InventoryAnalytics() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalValue: 0,
    valueChange: 0,
    turnoverRate: 0,
    turnoverChange: 0,
    stockAccuracy: 0,
    accuracyChange: 0,
    avgDaysToSell: 0,
    daysChange: 0,
  });
  const [timeRange, setTimeRange] = useState('30');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      setAnalytics({
        totalValue: 1247850,
        valueChange: 12.5,
        turnoverRate: 4.2,
        turnoverChange: 8.3,
        stockAccuracy: 98.7,
        accuracyChange: 2.1,
        avgDaysToSell: 45,
        daysChange: -5.2,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <InventoryLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </InventoryLayout>
    );
  }

  return (
    <InventoryLayout>
      <Head>
        <title>Inventory Analytics - DH Ventures</title>
        <meta name="description" content="Advanced inventory analytics and insights" />
      </Head>

      <div className="p-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Inventory Analytics</h1>
            <p className="text-gray-600 mt-1">Advanced insights and performance metrics</p>
          </div>
          <div className="flex gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="365">Last Year</option>
            </select>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export Report
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Inventory Value */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className={`text-sm font-medium px-3 py-1 rounded-full ${analytics.valueChange >= 0 ? 'bg-green-400/20' : 'bg-red-400/20'}`}>
                {analytics.valueChange >= 0 ? '+' : ''}{analytics.valueChange}%
              </span>
            </div>
            <p className="text-white/80 text-sm mb-1">Total Inventory Value</p>
            <p className="text-3xl font-bold">GH₵ {analytics.totalValue.toLocaleString()}</p>
          </div>

          {/* Turnover Rate */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${analytics.turnoverChange >= 0 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                {analytics.turnoverChange >= 0 ? '+' : ''}{analytics.turnoverChange}%
              </span>
            </div>
            <p className="text-gray-600 text-sm mb-1">Inventory Turnover</p>
            <p className="text-3xl font-bold text-gray-900">{analytics.turnoverRate}x</p>
            <p className="text-xs text-gray-500 mt-2">per year</p>
          </div>

          {/* Stock Accuracy */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${analytics.accuracyChange >= 0 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                {analytics.accuracyChange >= 0 ? '+' : ''}{analytics.accuracyChange}%
              </span>
            </div>
            <p className="text-gray-600 text-sm mb-1">Stock Accuracy</p>
            <p className="text-3xl font-bold text-gray-900">{analytics.stockAccuracy}%</p>
            <p className="text-xs text-gray-500 mt-2">cycle count accuracy</p>
          </div>

          {/* Avg Days to Sell */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${analytics.daysChange <= 0 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                {analytics.daysChange >= 0 ? '+' : ''}{analytics.daysChange}%
              </span>
            </div>
            <p className="text-gray-600 text-sm mb-1">Avg Days to Sell</p>
            <p className="text-3xl font-bold text-gray-900">{analytics.avgDaysToSell}</p>
            <p className="text-xs text-gray-500 mt-2">days on hand</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Inventory Value Trend */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Inventory Value Trend</h2>
            <div className="h-64 flex items-end justify-between gap-2">
              {[65, 72, 68, 85, 78, 92, 88, 95, 90, 98, 93, 100].map((height, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg hover:from-blue-600 hover:to-blue-500 transition-all cursor-pointer" style={{ height: `${height}%` }}></div>
                  <span className="text-xs text-gray-500">{index + 1}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Inventory Value (GH₵)</span>
              </div>
            </div>
          </div>

          {/* Category Distribution */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Stock by Category</h2>
            <div className="space-y-4">
              {[
                { name: 'Electronics', value: 35, color: 'bg-blue-500' },
                { name: 'Clothing', value: 25, color: 'bg-green-500' },
                { name: 'Home & Garden', value: 20, color: 'bg-purple-500' },
                { name: 'Sports & Outdoors', value: 12, color: 'bg-orange-500' },
                { name: 'Others', value: 8, color: 'bg-gray-400' },
              ].map((category, index) => (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">{category.name}</span>
                    <span className="text-sm font-bold text-gray-900">{category.value}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`${category.color} h-3 rounded-full transition-all duration-500`}
                      style={{ width: `${category.value}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Movers */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Fast Moving Items</h2>
            <div className="space-y-3">
              {[
                { name: 'Samsung Galaxy S24', qty: 125, trend: '+24%' },
                { name: 'Nike Air Max', qty: 98, trend: '+18%' },
                { name: 'Apple AirPods Pro', qty: 87, trend: '+15%' },
                { name: 'Sony WH-1000XM5', qty: 76, trend: '+12%' },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.qty} units sold</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    {item.trend}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Slow Movers */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Slow Moving Items</h2>
            <div className="space-y-3">
              {[
                { name: 'Vintage Lamp Set', days: 120, qty: 15 },
                { name: 'Garden Tool Kit', days: 95, qty: 8 },
                { name: 'Ceramic Vase', days: 87, qty: 12 },
                { name: 'Wall Clock', days: 72, qty: 5 },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.qty} units in stock</p>
                  </div>
                  <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                    {item.days}d
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Warehouse Performance */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Warehouse Performance</h2>
            <div className="space-y-4">
              {[
                { name: 'Main Shop', efficiency: 94, color: 'text-green-600' },
                { name: 'North Branch', efficiency: 88, color: 'text-blue-600' },
                { name: 'South Branch', efficiency: 82, color: 'text-yellow-600' },
                { name: 'East Branch', efficiency: 76, color: 'text-orange-600' },
              ].map((warehouse, index) => (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">{warehouse.name}</span>
                    <span className={`text-sm font-bold ${warehouse.color}`}>{warehouse.efficiency}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`bg-gradient-to-r from-green-400 to-green-500 h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${warehouse.efficiency}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </InventoryLayout>
  );
}

