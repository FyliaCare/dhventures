import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';

interface InventoryItem {
  id: string;
  warehouse_id: string;
  warehouse_name: string;
  sku: string;
  product_name: string;
  quantity_available: number;
  quantity_reserved: number;
  quantity_committed: number;
}

export default function StockOperations() {
  const router = useRouter();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [operation, setOperation] = useState<'reserve' | 'release' | 'commit'>('reserve');
  const [selectedItem, setSelectedItem] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(0);
  const [orderId, setOrderId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/inventory`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setInventory(response.data.data || []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  const handleOperation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('token');
      const payload = {
        inventory_id: selectedItem,
        quantity: Number(quantity),
        ...(orderId && { order_id: orderId })
      };

      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/inventory/${operation}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({
        type: 'success',
        text: `Stock ${operation} operation completed successfully`
      });

      // Reset form
      setQuantity(0);
      setOrderId('');
      fetchInventory();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Operation failed'
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedInventory = inventory.find(item => item.id === selectedItem);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Stock Operations</h1>
              <p className="mt-1 text-sm text-gray-500">
                Reserve, release, and commit inventory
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Operation Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Stock Operation Form</h2>
              </div>
              <div className="p-6">
                <form onSubmit={handleOperation} className="space-y-6">
                  {/* Operation Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Operation Type
                    </label>
                    <div className="grid grid-cols-3 gap-4">
                      <button
                        type="button"
                        onClick={() => setOperation('reserve')}
                        className={`p-4 border-2 rounded-lg text-center transition ${
                          operation === 'reserve'
                            ? 'border-yellow-500 bg-yellow-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-2xl mb-2">🔒</div>
                        <div className="font-semibold">Reserve</div>
                        <div className="text-xs text-gray-500 mt-1">Hold for order</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setOperation('release')}
                        className={`p-4 border-2 rounded-lg text-center transition ${
                          operation === 'release'
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-2xl mb-2">🔓</div>
                        <div className="font-semibold">Release</div>
                        <div className="text-xs text-gray-500 mt-1">Cancel reservation</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setOperation('commit')}
                        className={`p-4 border-2 rounded-lg text-center transition ${
                          operation === 'commit'
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-2xl mb-2">✅</div>
                        <div className="font-semibold">Commit</div>
                        <div className="text-xs text-gray-500 mt-1">Pick/pack items</div>
                      </button>
                    </div>
                  </div>

                  {/* Inventory Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Inventory Item *
                    </label>
                    <select
                      value={selectedItem}
                      onChange={(e) => setSelectedItem(e.target.value)}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Choose an item...</option>
                      {inventory.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.sku} - {item.product_name} ({item.warehouse_name}) - Available: {item.quantity_available}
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
                      placeholder="Enter quantity"
                    />
                    {selectedInventory && (
                      <p className="mt-1 text-sm text-gray-500">
                        Available: {selectedInventory.quantity_available} | 
                        Reserved: {selectedInventory.quantity_reserved} | 
                        Committed: {selectedInventory.quantity_committed}
                      </p>
                    )}
                  </div>

                  {/* Order ID (optional for reserve/commit) */}
                  {(operation === 'reserve' || operation === 'commit') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Order ID {operation === 'reserve' && '(Required)'}
                      </label>
                      <input
                        type="text"
                        value={orderId}
                        onChange={(e) => setOrderId(e.target.value)}
                        required={operation === 'reserve'}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., ORD-2024-001"
                      />
                    </div>
                  )}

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
                    disabled={loading || !selectedItem || quantity <= 0}
                    className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition ${
                      operation === 'reserve'
                        ? 'bg-yellow-600 hover:bg-yellow-700'
                        : operation === 'release'
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-green-600 hover:bg-green-700'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {loading ? 'Processing...' : `${operation.charAt(0).toUpperCase() + operation.slice(1)} Stock`}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Info Panel */}
          <div className="space-y-6">
            {/* Operation Guide */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Operation Guide</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">🔒</span>
                    <h4 className="font-semibold text-gray-900">Reserve</h4>
                  </div>
                  <p className="text-sm text-gray-600 ml-10">
                    Hold stock for a pending order. Reduces available quantity but doesn't commit the stock yet.
                  </p>
                </div>
                <div>
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">🔓</span>
                    <h4 className="font-semibold text-gray-900">Release</h4>
                  </div>
                  <p className="text-sm text-gray-600 ml-10">
                    Cancel a reservation and return stock to available. Use when an order is cancelled.
                  </p>
                </div>
                <div>
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">✅</span>
                    <h4 className="font-semibold text-gray-900">Commit</h4>
                  </div>
                  <p className="text-sm text-gray-600 ml-10">
                    Move reserved stock to committed status. Use when items are picked and ready to ship.
                  </p>
                </div>
              </div>
            </div>

            {/* Recent Operations */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => router.push('/admin/inventory/movements')}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition"
                >
                  📋 View Movement History
                </button>
                <button
                  onClick={() => router.push('/admin/inventory/adjustments')}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition"
                >
                  ⚙️ Make Adjustment
                </button>
                <button
                  onClick={() => router.push('/admin/inventory/transfer')}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition"
                >
                  🔄 Transfer Stock
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

