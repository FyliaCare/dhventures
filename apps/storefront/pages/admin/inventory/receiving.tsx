import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';

export default function Receiving() {
  const router = useRouter();

  useEffect(() => {
    // Auto-login for development
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
      localStorage.setItem('token', 'dev-token-' + Date.now());
    }
  }, []);

  return (
    <InventoryLayout>
      <Head><title>Receiving - DH Ventures</title></Head>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Goods Receiving</h1>
          <p className="text-gray-600 mt-1">Process incoming shipments and match with purchase orders</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-8 text-center">
          <svg className="w-16 h-16 text-blue-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Goods Receiving Module</h2>
          <p className="text-gray-600">Scan barcodes, match POs, and process incoming inventory</p>
        </div>
      </div>
    </InventoryLayout>
  );
}

