import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';

interface Warehouse {
  id: string;
  name: string;
  code: string;
}

interface InventoryItem {
  id: string;
  sku: string;
  product_name: string;
  quantity_available: number;
}

export default function StockTransfer() {
  const router = useRouter();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [fromWarehouse, setFromWarehouse] = useState<string>('');
  const [toWarehouse, setToWarehouse] = useState<string>('');
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(0);
  const [reason, setReason] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    fetchWarehouses();

    // Pre-fill from query params
    const { from } = router.query;
    if (from) {
      setFromWarehouse(from as string);
    }
  }, [router.query]);

  useEffect(() => {
    if (fromWarehouse) {
      fetchWarehouseInventory();
    }
  }, [fromWarehouse]);

  const fetchWarehouses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/inventory/warehouses`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setWarehouses(response.data.data || []);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
    }
  };

  const fetchWarehouseInventory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/inventory/warehouses/${fromWarehouse}/inventory`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setInventory(response.data.data || []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('token');
      
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/inventory/transfer`,
        {
          from_warehouse_id: fromWarehouse,
          to_warehouse_id: toWarehouse,
          inventory_id: selectedItem,
          quantity: Number(quantity),
          reason: reason
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({
        type: 'success',
        text: 'Stock transfer completed successfully'
      });

      // Reset form
      setQuantity(0);
      setReason('');
      setSelectedItem('');
      fetchWarehouseInventory();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Transfer failed'
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedInventory = inventory.find(item => item.id === selectedItem);
  const fromWarehouseName = warehouses.find(w => w.id === fromWarehouse)?.name;
  const toWarehouseName = warehouses.find(w => w.id === toWarehouse)?.name;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Stock Transfer</h1>
              <p className="mt-1 text-sm text-gray-500">
                Transfer inventory between shops
              </p>
            </div>
            <button
              onClick={() => router.push('/admin/inventory/advanced')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              ← Back to Inventory
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Transfer Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Transfer Form</h2>
              </div>
              <div className="p-6">
                <form onSubmit={handleTransfer} className="space-y-6">
                  {/* Warehouse Selection */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        From Warehouse *
                      </label>
                      <select
                        value={fromWarehouse}
                        onChange={(e) => {
                          setFromWarehouse(e.target.value);
                          setSelectedItem('');
                        }}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select source...</option>
                        {warehouses.map((wh) => (
                          <option key={wh.id} value={wh.id}>
                            {wh.name} ({wh.code})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        To Shop *
                      </label>
                      <select
                        value={toWarehouse}
                        onChange={(e) => setToWarehouse(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select destination...</option>
                        {warehouses
                          .filter(wh => wh.id !== fromWarehouse)
                          .map((wh) => (
                            <option key={wh.id} value={wh.id}>
                              {wh.name} ({wh.code})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  {/* Visual Transfer Indicator */}
                  {fromWarehouse && toWarehouse && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-blue-900">{fromWarehouseName}</div>
                          <div className="mx-4 text-2xl text-blue-600">→</div>
                          <div className="text-sm font-medium text-blue-900">{toWarehouseName}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Item Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Item *
                    </label>
                    <select
                      value={selectedItem}
                      onChange={(e) => setSelectedItem(e.target.value)}
                      required
                      disabled={!fromWarehouse}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="">Choose an item...</option>
                      {inventory.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.sku} - {item.product_name} (Available: {item.quantity_available})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantity *
                    </label>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      min="1"
                      max={selectedInventory?.quantity_available || undefined}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter quantity to transfer"
                    />
                    {selectedInventory && (
                      <p className="mt-1 text-sm text-gray-500">
                        Maximum available: {selectedInventory.quantity_available} units
                      </p>
                    )}
                  </div>

                  {/* Reason */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Transfer Reason *
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      required
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Restocking, Rebalancing inventory, Closer to delivery location..."
                    />
                  </div>

                  {/* Message */}
                  {message && (
                    <div
                      className={`p-4 rounded-lg ${
                        message.type === 'success'
                          ? 'bg-green-50 text-green-800'
                          : 'bg-red-50 text-red-800'
                      }`}
                    >
                      {message.text}
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading || !fromWarehouse || !toWarehouse || !selectedItem || quantity <= 0}
                    className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Processing Transfer...' : `Transfer ${quantity || 0} Units`}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Info Panel */}
          <div className="space-y-6">
            {/* Transfer Guide */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Transfer Process</h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                    1
                  </div>
                  <div className="ml-3">
                    <div className="text-sm font-medium text-gray-900">Select Shops</div>
                    <div className="text-xs text-gray-500 mt-1">Choose source and destination</div>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                    2
                  </div>
                  <div className="ml-3">
                    <div className="text-sm font-medium text-gray-900">Choose Item</div>
                    <div className="text-xs text-gray-500 mt-1">Select product and quantity</div>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                    3
                  </div>
                  <div className="ml-3">
                    <div className="text-sm font-medium text-gray-900">Transfer</div>
                    <div className="text-xs text-gray-500 mt-1">Stock moves instantly</div>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                    4
                  </div>
                  <div className="ml-3">
                    <div className="text-sm font-medium text-gray-900">Track</div>
                    <div className="text-xs text-gray-500 mt-1">View in movement history</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Common Reasons */}
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Common Reasons</h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li>• Rebalancing stock levels</li>
                <li>• Closer to customer location</li>
                <li>• Shop capacity optimization</li>
                <li>• Consolidating inventory</li>
                <li>• Fulfillment optimization</li>
              </ul>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Links</h3>
              <div className="space-y-2">
                <button
                  onClick={() => router.push('/admin/inventory/movements?type=transfer_out')}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition"
                >
                  📋 View Transfer History
                </button>
                <button
                  onClick={() => router.push('/admin/warehouses')}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition"
                >
                  🏭 Manage Warehouses
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

