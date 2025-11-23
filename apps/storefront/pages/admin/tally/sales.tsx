import { StoreLayout } from '@/src/shared/components/layouts';
import { format } from 'date-fns';

export default function DailySales() {
  return (
    <StoreLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Daily Sales</h1>
            <p className="text-gray-600 mt-2">{format(new Date(), 'EEEE, MMMM dd, yyyy')}</p>
          </div>
          <button className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-medium">
            Generate Report
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <p className="text-gray-600 text-sm mb-2">Today's Revenue</p>
            <p className="text-3xl font-bold text-gray-900">$12,426</p>
            <p className="text-emerald-600 text-sm mt-2">↑ 12.5% from yesterday</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <p className="text-gray-600 text-sm mb-2">Transactions</p>
            <p className="text-3xl font-bold text-gray-900">142</p>
            <p className="text-blue-600 text-sm mt-2">↑ 8 more than yesterday</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <p className="text-gray-600 text-sm mb-2">Items Sold</p>
            <p className="text-3xl font-bold text-gray-900">287</p>
            <p className="text-purple-600 text-sm mt-2">2.02 items/transaction</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <p className="text-gray-600 text-sm mb-2">Returns</p>
            <p className="text-3xl font-bold text-gray-900">3</p>
            <p className="text-gray-500 text-sm mt-2">-$287.50 total</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Methods</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                <div>
                  <p className="text-gray-900 font-medium">Credit Card</p>
                  <p className="text-gray-600 text-sm">89 transactions</p>
                </div>
              </div>
              <p className="text-gray-900 font-bold">$8,245</p>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-gray-900 font-medium">Cash</p>
                  <p className="text-gray-600 text-sm">41 transactions</p>
                </div>
              </div>
              <p className="text-gray-900 font-bold">$3,124</p>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-gray-900 font-medium">Mobile Pay</p>
                  <p className="text-gray-600 text-sm">12 transactions</p>
                </div>
              </div>
              <p className="text-gray-900 font-bold">$1,057</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Hourly Breakdown</h2>
          <div className="h-64 flex items-center justify-center text-gray-500">
            <p>Sales chart visualization will appear here</p>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
