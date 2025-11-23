import React from 'react';
import Link from 'next/link';

interface TallyLayoutProps {
  children: React.ReactNode;
}

export default function TallyLayout({ children }: TallyLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-900/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Tally System</h1>
                <p className="text-sm text-slate-400">Financial Management & Accounting</p>
              </div>
            </div>

            <nav className="flex items-center gap-2">
              <Link
                href="/admin/inventory"
                className="px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                Inventory
              </Link>
              <Link
                href="/admin/management"
                className="px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                Management
              </Link>
              <Link
                href="/admin/portal"
                className="px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                Dashboard
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-slate-800/50 border-b border-slate-700">
        <div className="container mx-auto px-6">
          <nav className="flex gap-1 overflow-x-auto">
            <Link
              href="/admin/tally"
              className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 border-b-2 border-transparent hover:border-emerald-500 transition-colors whitespace-nowrap"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/tally/invoices"
              className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 border-b-2 border-transparent hover:border-emerald-500 transition-colors whitespace-nowrap"
            >
              Invoices
            </Link>
            <Link
              href="/admin/tally/expenses"
              className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 border-b-2 border-transparent hover:border-emerald-500 transition-colors whitespace-nowrap"
            >
              Expenses
            </Link>
            <Link
              href="/admin/tally/payments"
              className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 border-b-2 border-transparent hover:border-emerald-500 transition-colors whitespace-nowrap"
            >
              Payments
            </Link>
            <Link
              href="/admin/tally/reports"
              className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 border-b-2 border-transparent hover:border-emerald-500 transition-colors whitespace-nowrap"
            >
              Reports
            </Link>
            <Link
              href="/admin/tally/ledger"
              className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 border-b-2 border-transparent hover:border-emerald-500 transition-colors whitespace-nowrap"
            >
              Ledger
            </Link>
            <Link
              href="/admin/tally/customers"
              className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 border-b-2 border-transparent hover:border-emerald-500 transition-colors whitespace-nowrap"
            >
              Customers
            </Link>
            <Link
              href="/admin/tally/vendors"
              className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 border-b-2 border-transparent hover:border-emerald-500 transition-colors whitespace-nowrap"
            >
              Vendors
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
