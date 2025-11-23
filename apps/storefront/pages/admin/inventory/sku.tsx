import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';

export default function SKUManagement() {
  const router = useRouter();

  useEffect(() => {
    // Auto-login for development
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
      localStorage.setItem('token', 'dev-token-' + Date.now());
    }
  }, []);

  return (
    <InventoryLayout>
      <Head><title>SKU Management - DH Ventures</title></Head>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">SKU Management</h1>
          <p className="text-gray-600 mt-1">Configure SKU format and generate barcodes</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">SKU Format Configuration</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Prefix</label>
                <input type="text" placeholder="e.g., PROD" className="w-full px-4 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Digits</label>
                <input type="number" placeholder="e.g., 6" className="w-full px-4 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category Code</label>
                <input type="text" placeholder="e.g., ELEC" className="w-full px-4 py-2 border rounded-lg" />
              </div>
              <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Save Configuration
              </button>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Barcode Generator</h2>
            <div className="text-center p-8 bg-gray-50 rounded-lg mb-4">
              <svg className="w-full h-24" viewBox="0 0 200 80">
                <rect x="10" y="10" width="4" height="60" fill="black"/>
                <rect x="18" y="10" width="2" height="60" fill="black"/>
                <rect x="24" y="10" width="6" height="60" fill="black"/>
                <rect x="34" y="10" width="2" height="60" fill="black"/>
                <rect x="40" y="10" width="4" height="60" fill="black"/>
                <rect x="48" y="10" width="6" height="60" fill="black"/>
                <rect x="58" y="10" width="2" height="60" fill="black"/>
                <rect x="64" y="10" width="4" height="60" fill="black"/>
                <text x="100" y="50" fontSize="12" textAnchor="middle">Sample Barcode</text>
              </svg>
            </div>
            <button className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              Generate Barcode
            </button>
          </div>
        </div>
      </div>
    </InventoryLayout>
  );
}

