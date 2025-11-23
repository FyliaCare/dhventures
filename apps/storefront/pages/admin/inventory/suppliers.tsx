import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';

interface Supplier {
  id: string;
  name: string;
  code: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  rating: number;
  total_orders: number;
  on_time_delivery: number;
  status: 'active' | 'inactive';
}

export default function Suppliers() {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    setSuppliers([
      {
        id: '1',
        name: 'Samsung Electronics Ltd',
        code: 'SUP-001',
        contact_person: 'David Kim',
        email: 'orders@samsung-supply.com',
        phone: '+233 20 123 4567',
        address: 'Accra, Ghana',
        rating: 4.8,
        total_orders: 156,
        on_time_delivery: 94,
        status: 'active',
      },
      {
        id: '2',
        name: 'Nike Distribution Africa',
        code: 'SUP-002',
        contact_person: 'Sarah Johnson',
        email: 'africa@nike-dist.com',
        phone: '+233 20 234 5678',
        address: 'Kumasi, Ghana',
        rating: 4.5,
        total_orders: 89,
        on_time_delivery: 91,
        status: 'active',
      },
    ]);
  }, []);

  return (
    <InventoryLayout>
      <Head><title>Suppliers - DH Ventures</title></Head>
      <div className="p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Suppliers</h1>
            <p className="text-gray-600 mt-1">Manage supplier relationships and performance</p>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Supplier
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {suppliers.map((supplier) => (
            <div key={supplier.id} className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{supplier.name}</h3>
                  <p className="text-sm text-gray-500">{supplier.code}</p>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">{supplier.status}</span>
              </div>
              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600"><span className="font-medium">Contact:</span> {supplier.contact_person}</p>
                <p className="text-sm text-gray-600"><span className="font-medium">Email:</span> {supplier.email}</p>
                <p className="text-sm text-gray-600"><span className="font-medium">Phone:</span> {supplier.phone}</p>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{supplier.rating}</p>
                  <p className="text-xs text-gray-600">Rating</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{supplier.total_orders}</p>
                  <p className="text-xs text-gray-600">Orders</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{supplier.on_time_delivery}%</p>
                  <p className="text-xs text-gray-600">On-Time</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">View Details</button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Edit</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </InventoryLayout>
  );
}

