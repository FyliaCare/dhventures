import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';

interface Movement {
  id: string;
  date: string;
  sku: string;
  product: string;
  type: 'in' | 'out' | 'transfer' | 'adjustment';
  quantity: number;
  from_location: string;
  to_location: string;
  reference: string;
  user: string;
}

export default function MovementHistory() {
  const router = useRouter();
  const [movements, setMovements] = useState<Movement[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    setMovements([
      {
        id: '1',
        date: '2024-11-19 14:30',
        sku: 'ELEC-001',
        product: 'Samsung Galaxy S24',
        type: 'in',
        quantity: 50,
        from_location: 'Supplier',
        to_location: 'Main Warehouse',
        reference: 'PO-2024-145',
        user: 'System',
      },
      {
        id: '2',
        date: '2024-11-19 13:15',
        sku: 'CLTH-045',
        product: 'Nike Air Max',
        type: 'out',
        quantity: 3,
        from_location: 'Main Warehouse',
        to_location: 'Customer',
        reference: 'ORD-8821',
        user: 'System',
      },
    ]);
  }, []);

  const getTypeBadge = (type: string) => {
    const styles: {[key: string]: string} = {
      in: 'bg-green-100 text-green-800',
      out: 'bg-red-100 text-red-800',
      transfer: 'bg-blue-100 text-blue-800',
      adjustment: 'bg-yellow-100 text-yellow-800',
    };
    return styles[type];
  };

  return (
    <InventoryLayout>
      <Head><title>Movement History - DH Ventures</title></Head>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Movement History</h1>
          <p className="text-gray-600 mt-1">Complete inventory movement timeline</p>
        </div>
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Date/Time</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Product</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Quantity</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">From</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">To</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {movements.map((mov) => (
                <tr key={mov.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm">{mov.date}</td>
                  <td className="px-6 py-4"><span className="font-medium">{mov.product}</span><br/><span className="text-xs text-gray-500">{mov.sku}</span></td>
                  <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(mov.type)}`}>{mov.type}</span></td>
                  <td className="px-6 py-4 font-bold">{mov.type === 'out' ? '-' : '+'}{mov.quantity}</td>
                  <td className="px-6 py-4 text-sm">{mov.from_location}</td>
                  <td className="px-6 py-4 text-sm">{mov.to_location}</td>
                  <td className="px-6 py-4 font-mono text-sm">{mov.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </InventoryLayout>
  );
}

