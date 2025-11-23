import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';

interface LowStockAlert {
  id: string;
  sku: string;
  product_name: string;
  warehouse: string;
  current_stock: number;
  reorder_point: number;
  reorder_quantity: number;
  priority: 'high' | 'medium' | 'low';
  supplier: string;
  lead_time_days: number;
  last_order_date: string;
  suggested_order_qty: number;
}

export default function LowStockAlerts() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<LowStockAlert[]>([]);
  const [filterPriority, setFilterPriority] = useState('all');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(false);
    // Mock data
    setAlerts([
      {
        id: '1',
        sku: 'ELEC-089',
        product_name: 'Sony WH-1000XM5 Headphones',
        warehouse: 'Main Warehouse',
        current_stock: 5,
        reorder_point: 20,
        reorder_quantity: 50,
        priority: 'high',
        supplier: 'Sony Electronics Ltd',
        lead_time_days: 7,
        last_order_date: '2024-10-15',
        suggested_order_qty: 50,
      },
      {
        id: '2',
        sku: 'HOME-234',
        product_name: 'Philips Air Fryer XXL',
        warehouse: 'North Branch',
        current_stock: 12,
        reorder_point: 15,
        reorder_quantity: 30,
        priority: 'medium',
        supplier: 'Philips Home Appliances',
        lead_time_days: 10,
        last_order_date: '2024-11-01',
        suggested_order_qty: 30,
      },
      {
        id: '3',
        sku: 'CLTH-156',
        product_name: 'Adidas Ultraboost 24',
        warehouse: 'South Branch',
        current_stock: 8,
        reorder_point: 25,
        reorder_quantity: 60,
        priority: 'high',
        supplier: 'Adidas Distribution',
        lead_time_days: 5,
        last_order_date: '2024-10-28',
        suggested_order_qty: 60,
      },
    ]);
  };

  const getPriorityBadge = (priority: string) => {
    const styles: { [key: string]: string } = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-blue-100 text-blue-800',
    };
    return styles[priority] || styles.low;
  };

  const toggleSelectItem = (id: string) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkOrder = () => {
    if (selectedItems.length === 0) {
      alert('Please select items to order');
      return;
    }
    alert(`Creating purchase orders for ${selectedItems.length} items...`);
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filterPriority !== 'all' && alert.priority !== filterPriority) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  if (loading) {
    return (
      <InventoryLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading alerts...</p>
          </div>
        </div>
      </InventoryLayout>
    );
  }

  return (
    <InventoryLayout>
      <Head>
        <title>Low Stock Alerts - DH Ventures</title>
        <meta name="description" content="Manage low stock alerts and reorder points" />
      </Head>

      <div className="p-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Low Stock Alerts</h1>
            <p className="text-gray-600 mt-1">Monitor and manage inventory that needs reordering</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleBulkOrder}
              disabled={selectedItems.length === 0}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
                selectedItems.length > 0
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Create Bulk PO ({selectedItems.length})
            </button>
            <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium">
              Export Report
            </button>
          </div>
        </div>

        {/* Alert Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-white/80 text-sm mb-1">High Priority</p>
            <p className="text-3xl font-bold">{alerts.filter(a => a.priority === 'high').length}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-1">Medium Priority</p>
            <p className="text-3xl font-bold text-gray-900">{alerts.filter(a => a.priority === 'medium').length}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-1">Low Priority</p>
            <p className="text-3xl font-bold text-gray-900">{alerts.filter(a => a.priority === 'low').length}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                </svg>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-1">Suggested Orders</p>
            <p className="text-3xl font-bold text-gray-900">{alerts.reduce((sum, a) => sum + a.suggested_order_qty, 0)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Filter by Priority:</label>
            <div className="flex gap-2">
              {['all', 'high', 'medium', 'low'].map(priority => (
                <button
                  key={priority}
                  onClick={() => setFilterPriority(priority)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    filterPriority === priority
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Alerts Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedItems(filteredAlerts.map(a => a.id));
                        } else {
                          setSelectedItems([]);
                        }
                      }}
                      checked={selectedItems.length === filteredAlerts.length && filteredAlerts.length > 0}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Priority</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">SKU</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Product</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Shop</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Current</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Reorder Point</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Supplier</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Lead Time</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Suggested Qty</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredAlerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(alert.id)}
                        onChange={() => toggleSelectItem(alert.id)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase ${getPriorityBadge(alert.priority)}`}>
                        {alert.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm text-gray-900">{alert.sku}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-900">{alert.product_name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{alert.warehouse}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-red-600">{alert.current_stock}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900">{alert.reorder_point}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{alert.supplier}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900">{alert.lead_time_days} days</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-green-600">{alert.suggested_order_qty}</span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                        Create PO
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </InventoryLayout>
  );
}

