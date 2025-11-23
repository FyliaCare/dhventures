import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import ManagementLayout from '@/components/ManagementLayout';

export default function ManagementAnalytics() {
  const router = useRouter();
  const [timeRange, setTimeRange] = useState('30');

  useEffect(() => {
    // Auto-login for development
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
      localStorage.setItem('token', 'dev-token-' + Date.now());
    }
  }, []);

  const salesData = [
    { month: 'Jan', revenue: 45000, orders: 245, growth: 12 },
    { month: 'Feb', revenue: 52000, orders: 289, growth: 15 },
    { month: 'Mar', revenue: 48000, orders: 267, growth: -8 },
    { month: 'Apr', revenue: 61000, orders: 312, growth: 27 },
    { month: 'May', revenue: 58000, orders: 298, growth: -5 },
    { month: 'Jun', revenue: 67000, orders: 345, growth: 16 },
  ];

  return (
    <ManagementLayout>
      <Head><title>Analytics - Management</title></Head>
      <div className="p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Business Analytics</h1>
            <p className="text-gray-600 mt-1">Comprehensive insights into business performance</p>
          </div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-sm font-semibold">+18.2%</span>
            </div>
            <h3 className="text-2xl font-bold mb-1">GH₵ 351,240</h3>
            <p className="text-green-100 text-sm">Total Revenue</p>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <span className="text-sm font-semibold">+12.5%</span>
            </div>
            <h3 className="text-2xl font-bold mb-1">1,756</h3>
            <p className="text-blue-100 text-sm">Total Orders</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="text-sm font-semibold">+24.8%</span>
            </div>
            <h3 className="text-2xl font-bold mb-1">8,542</h3>
            <p className="text-purple-100 text-sm">Total Customers</p>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <span className="text-sm font-semibold">GH₵ 200</span>
            </div>
            <h3 className="text-2xl font-bold mb-1">GH₵ 199.91</h3>
            <p className="text-orange-100 text-sm">Avg Order Value</p>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Revenue Trend</h2>
          <div className="space-y-4">
            {salesData.map((data) => (
              <div key={data.month} className="flex items-center gap-4">
                <span className="w-12 text-sm font-medium text-gray-600">{data.month}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-green-400 to-green-500 h-full rounded-full flex items-center justify-end pr-3"
                    style={{ width: `${(data.revenue / 70000) * 100}%` }}
                  >
                    <span className="text-xs font-bold text-white">GH₵ {data.revenue.toLocaleString()}</span>
                  </div>
                </div>
                <span className={`text-sm font-bold w-16 text-right ${data.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {data.growth >= 0 ? '+' : ''}{data.growth}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Products */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Top Selling Products</h2>
            <div className="space-y-4">
              {[
                { name: 'Samsung Galaxy S24', sales: 234, revenue: 281000 },
                { name: 'Nike Air Max 2024', sales: 189, revenue: 94500 },
                { name: 'MacBook Pro M3', sales: 156, revenue: 624000 },
                { name: 'Sony WH-1000XM5', sales: 145, revenue: 58000 },
              ].map((product, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">{product.sales} units sold</p>
                  </div>
                  <p className="text-lg font-bold text-green-600">GH₵ {product.revenue.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Segments */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Customer Segments</h2>
            <div className="space-y-4">
              {[
                { segment: 'Premium', count: 1245, percentage: 15, color: 'purple' },
                { segment: 'Regular', count: 4856, percentage: 57, color: 'blue' },
                { segment: 'New', count: 2441, percentage: 28, color: 'green' },
              ].map((seg) => (
                <div key={seg.segment}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-gray-900">{seg.segment}</span>
                    <span className="text-sm text-gray-600">{seg.count} customers ({seg.percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`bg-${seg.color}-500 h-3 rounded-full`}
                      style={{ width: `${seg.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ManagementLayout>
  );
}
