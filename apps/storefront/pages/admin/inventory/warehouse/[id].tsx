import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';

interface InventoryItem {
  id: string;
  sku: string;
  product_name: string;
  quantity_on_hand: number;
  quantity_available: number;
  quantity_reserved: number;
  quantity_committed: number;
  quantity_damaged: number;
  quantity_in_transit: number;
  reorder_point: number;
  unit_cost: number;
}

interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string;
  capacity: number;
  utilization: number;
}

export default function WarehouseInventory() {
  const router = useRouter();
  const { id } = router.query;
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'available' | 'reserved' | 'committed' | 'all'>('all');

  useEffect(() => {
    // Auto-login for development
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
      localStorage.setItem('token', 'dev-token-' + Date.now());
    }
    if (id) {
      fetchWarehouseData();
    }
  }, [id]);

  const fetchWarehouseData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch warehouse details
      const warehouseRes = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/inventory/warehouses/${id}`,
        { headers }
      );

      // Fetch warehouse inventory
      const inventoryRes = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/inventory/warehouses/${id}/inventory`,
        { headers }
      );

      setWarehouse(warehouseRes.data);
      setInventory(inventoryRes.data.data || []);
    } catch (error) {
      console.error('Error fetching warehouse data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.product_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;

    switch (viewMode) {
      case 'available':
        return item.quantity_available > 0;
      case 'reserved':
        return item.quantity_reserved > 0;
      case 'committed':
        return item.quantity_committed > 0;
      default:
        return true;
    }
  });

  const stats = {
    totalItems: inventory.length,
    totalValue: inventory.reduce((sum, item) => sum + (item.quantity_on_hand * item.unit_cost), 0),
    totalAvailable: inventory.reduce((sum, item) => sum + item.quantity_available, 0),
    totalReserved: inventory.reduce((sum, item) => sum + item.quantity_reserved, 0),
    totalCommitted: inventory.reduce((sum, item) => sum + item.quantity_committed, 0),
    totalDamaged: inventory.reduce((sum, item) => sum + item.quantity_damaged, 0),
    lowStock: inventory.filter(item => item.quantity_available <= item.reorder_point).length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading warehouse data...</div>
      </div>
    );
  }

  if (!warehouse) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Warehouse not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-gray-900">{warehouse.name}</h1>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {warehouse.code}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">{warehouse.address}</p>
              <div className="mt-3">
                <div className="text-sm text-gray-600">Capacity Utilization</div>
                <div className="mt-1 w-64 bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${
                      warehouse.utilization >= 90 ? 'bg-red-500' :
                      warehouse.utilization >= 70 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${warehouse.utilization}%` }}
                  />
                </div>
                <div className="mt-1 text-xs text-gray-500">{warehouse.utilization}% used</div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push(`/admin/inventory/transfer?from=${id}`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Transfer Stock
              </button>
              <button
                onClick={() => router.push('/admin/inventory/advanced')}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                ← Back
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500 mb-1">Total Items</div>
            <div className="text-2xl font-bold text-gray-900">{stats.totalItems}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500 mb-1">Total Value</div>
            <div className="text-2xl font-bold text-gray-900">${stats.totalValue.toLocaleString()}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500 mb-1">Available Units</div>
            <div className="text-2xl font-bold text-green-600">{stats.totalAvailable.toLocaleString()}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500 mb-1">Low Stock Items</div>
            <div className="text-2xl font-bold text-red-600">{stats.lowStock}</div>
          </div>
        </div>

        {/* Stock Breakdown */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock Breakdown</h3>
          <div className="grid grid-cols-4 gap-6">
            <div>
              <div className="text-sm text-gray-500 mb-2">Available</div>
              <div className="text-3xl font-bold text-green-600">{stats.totalAvailable}</div>
              <div className="text-xs text-gray-500 mt-1">Ready to reserve</div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-2">Reserved</div>
              <div className="text-3xl font-bold text-yellow-600">{stats.totalReserved}</div>
              <div className="text-xs text-gray-500 mt-1">Held for orders</div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-2">Committed</div>
              <div className="text-3xl font-bold text-blue-600">{stats.totalCommitted}</div>
              <div className="text-xs text-gray-500 mt-1">Picked/packing</div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-2">Damaged</div>
              <div className="text-3xl font-bold text-red-600">{stats.totalDamaged}</div>
              <div className="text-xs text-gray-500 mt-1">Unsellable</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search SKU or Product
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Enter SKU or product name..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                View Mode
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode('all')}
                  className={`px-4 py-2 rounded-lg ${
                    viewMode === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setViewMode('available')}
                  className={`px-4 py-2 rounded-lg ${
                    viewMode === 'available'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Available
                </button>
                <button
                  onClick={() => setViewMode('reserved')}
                  className={`px-4 py-2 rounded-lg ${
                    viewMode === 'reserved'
                      ? 'bg-yellow-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Reserved
                </button>
                <button
                  onClick={() => setViewMode('committed')}
                  className={`px-4 py-2 rounded-lg ${
                    viewMode === 'committed'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Committed
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    SKU / Product
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    On Hand
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Available
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Reserved
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Committed
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    In Transit
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Damaged
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                      No inventory items found
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => (
                    <tr
                      key={item.id}
                      className={
                        item.quantity_available <= item.reorder_point
                          ? 'bg-red-50'
                          : ''
                      }
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{item.sku}</div>
                        <div className="text-sm text-gray-500">{item.product_name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                        {item.quantity_on_hand}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600 font-medium">
                        {item.quantity_available}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-yellow-600">
                        {item.quantity_reserved}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-blue-600">
                        {item.quantity_committed}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-purple-600">
                        {item.quantity_in_transit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600">
                        {item.quantity_damaged}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => router.push(`/admin/inventory/adjustments?inventory_id=${item.id}`)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Adjust
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
