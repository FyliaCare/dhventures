import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { InventoryLayout } from '@/src/shared/components/layouts';

export default function Reports() {
  const router = useRouter();

  useEffect(() => {
    // Auto-login for development
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
      localStorage.setItem('token', 'dev-token-' + Date.now());
    }
  }, []);

  const reports = [
    { name: 'Inventory Valuation Report', description: 'Current inventory value by category and shop', icon: '💰' },
    { name: 'Stock Movement Report', description: 'Detailed movement history with trends', icon: '📊' },
    { name: 'Low Stock Alert Report', description: 'Items requiring reorder', icon: '⚠️' },
    { name: 'Shop Performance', description: 'Utilization and efficiency metrics', icon: '🏪' },
    { name: 'Turnover Analysis', description: 'Inventory turnover rates and trends', icon: '🔄' },
    { name: 'Aging Inventory Report', description: 'Slow-moving and obsolete stock', icon: '⏰' },
  ];

  return (
    <InventoryLayout>
      <Head><title>Reports - DH Ventures</title></Head>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Inventory Reports</h1>
          <p className="text-gray-600 mt-1">Generate and export customizable inventory reports</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report, index) => (
            <div key={index} className="bg-white rounded-xl shadow-md hover:shadow-lg transition p-6">
              <div className="text-4xl mb-4">{report.icon}</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{report.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{report.description}</p>
              <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                Generate Report
              </button>
            </div>
          ))}
        </div>
      </div>
    </InventoryLayout>
  );
}

