import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';

interface Transfer {
  id: string;
  reference: string;
  date: string;
  from_warehouse: string;
  to_warehouse: string;
  items_count: number;
  status: 'pending' | 'in-transit' | 'completed' | 'cancelled';
  created_by: string;
}

export default function Transfers() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [transfers, setTransfers] = useState<Transfer[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    setLoading(false);
    setTransfers([
      {
        id: '1',
        reference: 'TRF-2024-001',
        date: '2024-11-19',
        from_warehouse: 'Main Warehouse',
        to_warehouse: 'North Branch',
        items_count: 15,
        status: 'in-transit',
        created_by: 'John Doe',
      },
      {
        id: '2',
        reference: 'TRF-2024-002',
        date: '2024-11-18',
        from_warehouse: 'South Branch',
        to_warehouse: 'Main Warehouse',
        items_count: 8,
        status: 'completed',
        created_by: 'Jane Smith',
      },
    ]);
  }, []);

  const getStatusBadge = (status: string) => {
    const styles: {[key: string]: string} = {
      pending: 'bg-yellow-100 text-yellow-800',
      'in-transit': 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return styles[status] || styles.pending;
  };

  if (loading) {
    return (
      <InventoryLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        </div>
      </InventoryLayout>
    );
  }

  return (
    <InventoryLayout>
      <Head>
        <title>Stock Transfers - DH Ventures</title>
      </Head>
      <div className="p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Stock Transfers</h1>
            <p className="text-gray-600 mt-1">Manage inter-shop inventory transfers</p>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            New Transfer
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm mb-1">Total Transfers</p>
            <p className="text-3xl font-bold text-gray-900">{transfers.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm mb-1">In Transit</p>
            <p className="text-3xl font-bold text-blue-600">{transfers.filter(t => t.status === 'in-transit').length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm mb-1">Pending</p>
            <p className="text-3xl font-bold text-yellow-600">{transfers.filter(t => t.status === 'pending').length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm mb-1">Completed</p>
            <p className="text-3xl font-bold text-green-600">{transfers.filter(t => t.status === 'completed').length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Reference</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">From</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">To</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Items</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transfers.map((transfer) => (
                <tr key={transfer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-sm">{transfer.reference}</td>
                  <td className="px-6 py-4 text-sm">{transfer.date}</td>
                  <td className="px-6 py-4 text-sm">{transfer.from_warehouse}</td>
                  <td className="px-6 py-4 text-sm">{transfer.to_warehouse}</td>
                  <td className="px-6 py-4 text-sm font-bold">{transfer.items_count}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(transfer.status)}`}>
                      {transfer.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </InventoryLayout>
  );
}

