import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { InventoryLayout } from '@/src/shared/components/layouts';

interface Warehouse {
  id: string;
  name: string;
  code: string;
  location: string;
  capacity: number;
  current_utilization: number;
  total_items: number;
  low_stock_items: number;
  total_value: number;
  manager: string;
  status: 'active' | 'inactive';
}

export default function Warehouses() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    setLoading(false);
    setWarehouses([
      {
        id: '1',
        name: 'Main Shop',
        code: 'WH-001',
        location: 'Accra, Ghana',
        capacity: 10000,
        current_utilization: 7500,
        total_items: 1245,
        low_stock_items: 23,
        total_value: 985420,
        manager: 'Kwame Mensah',
        status: 'active',
      },
      {
        id: '2',
        name: 'North Branch',
        code: 'WH-002',
        location: 'Kumasi, Ghana',
        capacity: 5000,
        current_utilization: 3200,
        total_items: 678,
        low_stock_items: 12,
        total_value: 456780,
        manager: 'Ama Owusu',
        status: 'active',
      },
      {
        id: '3',
        name: 'South Branch',
        code: 'WH-003',
        location: 'Takoradi, Ghana',
        capacity: 5000,
        current_utilization: 2100,
        total_items: 423,
        low_stock_items: 8,
        total_value: 234560,
        manager: 'Kofi Agyeman',
        status: 'active',
      },
    ]);
  };

  if (loading) {
    return (
      <InventoryLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading shops...</p>
          </div>
        </div>
      </InventoryLayout>
    );
  }

  return (
    <InventoryLayout>
      <Head>
        <title>Shops - DH Ventures</title>
        <meta name="description" content="Manage shop locations and capacity" />
      </Head>

      <div className="p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Shops</h1>
            <p className="text-gray-600 mt-1">Manage shop locations and monitor capacity</p>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Shop
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <p className="text-white/80 text-sm mb-1">Total Shops</p>
            <p className="text-3xl font-bold">{warehouses.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm mb-1">Total Capacity</p>
            <p className="text-3xl font-bold text-gray-900">{warehouses.reduce((sum, w) => sum + w.capacity, 0).toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm mb-1">Total Items</p>
            <p className="text-3xl font-bold text-gray-900">{warehouses.reduce((sum, w) => sum + w.total_items, 0).toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm mb-1">Total Value</p>
            <p className="text-3xl font-bold text-gray-900">GH₵ {warehouses.reduce((sum, w) => sum + w.total_value, 0).toLocaleString()}</p>
          </div>
        </div>

        {/* Shop Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {warehouses.map((warehouse) => {
            const utilizationPercent = (warehouse.current_utilization / warehouse.capacity) * 100;
            return (
              <div key={warehouse.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{warehouse.name}</h3>
                        <p className="text-sm text-gray-500">{warehouse.code}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full uppercase">
                      {warehouse.status}
                    </span>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {warehouse.location}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Manager: {warehouse.manager}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-gray-900">{warehouse.total_items}</p>
                      <p className="text-xs text-gray-600 mt-1">Total Items</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-yellow-600">{warehouse.low_stock_items}</p>
                      <p className="text-xs text-gray-600 mt-1">Low Stock</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">{utilizationPercent.toFixed(0)}%</p>
                      <p className="text-xs text-gray-600 mt-1">Utilized</p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Capacity Utilization</span>
                      <span className="font-medium text-gray-900">
                        {warehouse.current_utilization.toLocaleString()} / {warehouse.capacity.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all ${
                          utilizationPercent > 90 ? 'bg-red-500' : utilizationPercent > 75 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${utilizationPercent}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => router.push(`/admin/inventory/warehouse/${warehouse.id}`)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                    >
                      View Details
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </InventoryLayout>
  );
}

