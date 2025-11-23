import { StoreLayout } from '@/src/shared/components/layouts';
import { format } from 'date-fns';

export default function CashDrawer() {
  return (
    <StoreLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Cash Drawer Management</h1>
            <p className="text-gray-600 mt-2">Monitor and manage cash operations</p>
          </div>
          <div className="flex gap-3">
            <button className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 font-medium">
              Open Drawer
            </button>
            <button className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-medium">
              Count Cash
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-emerald-100 rounded-xl">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Current Balance</p>
                <p className="text-3xl font-bold text-gray-900">$3,847</p>
              </div>
            </div>
            <p className="text-gray-500 text-sm">Last counted: {format(new Date(), 'h:mm a')}</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Today's Cash Sales</p>
                <p className="text-3xl font-bold text-gray-900">$3,124</p>
              </div>
            </div>
            <p className="text-gray-500 text-sm">41 cash transactions</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-amber-100 rounded-xl">
                <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Variance</p>
                <p className="text-3xl font-bold text-amber-600">+$23</p>
              </div>
            </div>
            <p className="text-gray-500 text-sm">Expected vs Actual</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Cash Transactions</h2>
            <div className="space-y-3">
              {[
                { type: 'Sale', amount: 127.50, time: '2:45 PM', id: '#TXN-8472' },
                { type: 'Change', amount: -12.50, time: '2:42 PM', id: '#TXN-8471' },
                { type: 'Sale', amount: 89.00, time: '2:38 PM', id: '#TXN-8470' },
                { type: 'Sale', amount: 234.75, time: '2:31 PM', id: '#TXN-8469' },
                { type: 'Withdrawal', amount: -500.00, time: '2:00 PM', id: '#WD-0012' },
              ].map((txn, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-gray-900 font-medium">{txn.type}</p>
                    <p className="text-gray-600 text-sm">{txn.id} • {txn.time}</p>
                  </div>
                  <p className={`font-bold ${txn.amount > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {txn.amount > 0 ? '+' : ''}${Math.abs(txn.amount).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Denomination Breakdown</h2>
            <div className="space-y-3">
              {[
                { denom: '$100', count: 15, total: 1500 },
                { denom: '$50', count: 24, total: 1200 },
                { denom: '$20', count: 35, total: 700 },
                { denom: '$10', count: 18, total: 180 },
                { denom: '$5', count: 32, total: 160 },
                { denom: '$1', count: 87, total: 87 },
                { denom: 'Coins', count: 1, total: 20 },
              ].map((d, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-900 font-bold w-12">{d.denom}</span>
                    <span className="text-gray-600 text-sm">× {d.count}</span>
                  </div>
                  <span className="text-gray-900 font-bold">${d.total.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200 mt-4">
                <span className="text-gray-900 font-bold">Total Cash</span>
                <span className="text-gray-900 font-bold text-lg">$3,847.00</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
