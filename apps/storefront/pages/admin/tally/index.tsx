import React from 'react';
import { useRouter } from 'next/router';
import { format } from 'date-fns';
import { StoreLayout } from '@/src/shared/components/layouts';

export default function QuickSale() {
  const router = useRouter();

  return (
    <StoreLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quick Sale Terminal</h1>
          <p className="text-gray-600 mt-2">Fast checkout for walk-in customers</p>
        </div>

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Main POS */}
          <button
            onClick={() => router.push('/admin/tally/pos')}
            className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl p-8 hover:from-amber-600 hover:to-orange-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 bg-white/20 rounded-xl">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-2">POS Checkout</h3>
            <p className="text-white/90">Scan items and process payments</p>
          </button>

          {/* Today's Sales */}
          <button
            onClick={() => router.push('/admin/tally/sales')}
            className="bg-white rounded-2xl p-8 border-2 border-gray-200 hover:border-amber-500 transition-all shadow-lg hover:shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 bg-emerald-100 rounded-xl">
                <svg className="w-12 h-12 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-4xl font-bold text-emerald-600">$12.4k</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Today's Sales</h3>
            <p className="text-gray-600">142 transactions completed</p>
          </button>

          {/* Cash Drawer */}
          <button
            onClick={() => router.push('/admin/tally/cash')}
            className="bg-white rounded-2xl p-8 border-2 border-gray-200 hover:border-amber-500 transition-all shadow-lg hover:shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 bg-blue-100 rounded-xl">
                <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="text-4xl font-bold text-blue-600">$3.8k</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Cash Drawer</h3>
            <p className="text-gray-600">Current balance</p>
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <p className="text-gray-600 text-sm mb-2">Transactions Today</p>
            <p className="text-3xl font-bold text-gray-900">142</p>
            <p className="text-emerald-600 text-sm mt-2">↑ 8 more than yesterday</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <p className="text-gray-600 text-sm mb-2">Avg Transaction</p>
            <p className="text-3xl font-bold text-gray-900">$87.32</p>
            <p className="text-blue-600 text-sm mt-2">↑ $5.20 from yesterday</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <p className="text-gray-600 text-sm mb-2">Items Sold</p>
            <p className="text-3xl font-bold text-gray-900">287</p>
            <p className="text-purple-600 text-sm mt-2">2.02 items/sale</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <p className="text-gray-600 text-sm mb-2">Payment Methods</p>
            <p className="text-3xl font-bold text-gray-900">3</p>
            <p className="text-gray-600 text-sm mt-2">Card, Cash, Mobile</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Transactions */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
              <button
                onClick={() => router.push('/admin/tally/transactions')}
                className="text-amber-600 hover:text-amber-700 text-sm font-medium"
              >
                View All →
              </button>
            </div>

            <div className="space-y-3">
              {[
                { id: 'TXN-8472', customer: 'Sarah Johnson', amount: 1299.99, time: '2 min ago', items: 1, method: 'Card' },
                { id: 'TXN-8471', customer: 'Mike Chen', amount: 89.50, time: '5 min ago', items: 3, method: 'Cash' },
                { id: 'TXN-8470', customer: 'Emily Davis', amount: 249.99, time: '12 min ago', items: 1, method: 'Mobile' },
                { id: 'TXN-8469', customer: 'John Smith', amount: 1549.98, time: '18 min ago', items: 2, method: 'Card' },
              ].map((txn) => (
                <div key={txn.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 font-bold">
                      {txn.customer.charAt(0)}
                    </div>
                    <div>
                      <p className="text-gray-900 font-medium">{txn.customer}</p>
                      <p className="text-gray-600 text-xs">{txn.id} • {txn.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-900 font-bold">${txn.amount.toFixed(2)}</p>
                    <p className="text-gray-600 text-xs">{txn.items} items • {txn.method}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
            
            <div className="space-y-3">
              <button
                onClick={() => router.push('/admin/tally/pos')}
                className="w-full flex items-center gap-4 p-4 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors border border-amber-200"
              >
                <div className="p-3 bg-amber-500 rounded-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-gray-900">New Sale</p>
                  <p className="text-sm text-gray-600">Start POS checkout</p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => router.push('/admin/tally/returns')}
                className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="p-3 bg-red-100 rounded-lg">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3" />
                  </svg>
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-gray-900">Process Return</p>
                  <p className="text-sm text-gray-600">Handle refunds</p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => router.push('/admin/tally/cash')}
                className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="p-3 bg-blue-100 rounded-lg">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-gray-900">Count Cash</p>
                  <p className="text-sm text-gray-600">Verify drawer balance</p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => router.push('/admin/tally/reconciliation')}
                className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="p-3 bg-green-100 rounded-lg">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-gray-900">End of Day</p>
                  <p className="text-sm text-gray-600">Close shift & reconcile</p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => router.push('/admin/tally/reports')}
                className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="p-3 bg-purple-100 rounded-lg">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-gray-900">Generate Report</p>
                  <p className="text-sm text-gray-600">Export sales data</p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Current Status */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500 rounded-xl">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="text-gray-900 font-semibold text-lg">Store Status: Open</h4>
                <p className="text-gray-600 text-sm">
                  Current time: {format(new Date(), 'h:mm a')} • Shift started at 9:00 AM
                </p>
              </div>
            </div>
            <button className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-medium">
              View Full Dashboard
            </button>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
