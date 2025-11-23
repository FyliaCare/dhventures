import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';

export default function Fulfillment() {
  const router = useRouter();

  useEffect(() => {
    // Auto-login for development
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
      localStorage.setItem('token', 'dev-token-' + Date.now());
    }
  }, []);

  return (
    <InventoryLayout>
      <Head><title>Order Fulfillment - DH Ventures</title></Head>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Order Fulfillment</h1>
          <p className="text-gray-600 mt-1">Pick, pack, and ship customer orders efficiently</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-8 text-center">
          <svg className="w-16 h-16 text-green-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Fulfillment Center</h2>
          <p className="text-gray-600">Streamlined picking and packing workflows</p>
        </div>
      </div>
    </InventoryLayout>
  );
}

