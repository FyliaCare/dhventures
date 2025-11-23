import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import InventoryLayout from '@/components/InventoryLayout';
import Head from 'next/head';

interface InventoryItem {
  id: string;
  warehouse_id: string;
  warehouse_name: string;
  sku: string;
  product_name: string;
  quantity_on_hand: number;
  quantity_available: number;
}

export default function StockAdjustments() {
  const router = useRouter();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<string>('');
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'remove'>('add');
  const [quantity, setQuantity] = useState<number>(0);
  const [reason, setReason] = useState<string>('');
  const [reasonCategory, setReasonCategory] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const reasonCategories = {
    add: [
      { value: 'found', label: 'Found Stock' },
      { value: 'return', label: 'Customer Return' },
      { value: 'correction', label: 'Count Correction' },
      { value: 'other', label: 'Other' }
    ],
    remove: [
      { value: 'damaged', label: 'Damaged' },
      { value: 'lost', label: 'Lost/Stolen' },
      { value: 'expired', label: 'Expired' },
      { value: 'shrinkage', label: 'Shrinkage' },
      { value: 'correction', label: 'Count Correction' },
      { value: 'other', label: 'Other' }
    ]
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    fetchInventory();

    // Pre-fill from query params if present
    const { inventory_id } = router.query;
    if (inventory_id) {
      setSelectedItem(inventory_id as string);
    }
  }, [router.query]);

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

  const handleAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('token');
      const adjustmentQuantity = adjustmentType === 'add' ? quantity : -quantity;
      const reasonText = reasonCategory === 'other' ? reason : reasonCategory;

      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/inventory/adjust`,
        {
          inventory_id: selectedItem,
          quantity: adjustmentQuantity,
          reason: reasonText
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({
        type: 'success',
        text: 'Stock adjustment completed successfully'
      });

      // Reset form
      setQuantity(0);
      setReason('');
      setReasonCategory('');
      fetchInventory();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Adjustment failed'
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedInventory = inventory.find(item => item.id === selectedItem);

  return (
    <InventoryLayout>
      <Head>
        <title>Stock Adjustments - DH Ventures</title>
        <meta name="description" content="Manage inventory adjustments" />
      </Head>

      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Stock Adjustments</h1>
          <p className="text-gray-600 mt-1">Manually adjust inventory for damage, loss, or corrections</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Adjustment Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Adjustment Form</h2>
              </div>
              <div className="p-6">
                <form onSubmit={handleAdjustment} className="space-y-6">
                  {/* Adjustment Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Adjustment Type
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustmentType('add');
                          setReasonCategory('');
                        }}
                        className={`p-6 border-2 rounded-lg text-center transition ${
                          adjustmentType === 'add'
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-4xl mb-2">➕</div>
                        <div className="font-semibold text-lg">Add Stock</div>
                        <div className="text-xs text-gray-500 mt-1">Increase inventory count</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustmentType('remove');
                          setReasonCategory('');
                        }}
                        className={`p-6 border-2 rounded-lg text-center transition ${
                          adjustmentType === 'remove'
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-4xl mb-2">➖</div>
                        <div className="font-semibold text-lg">Remove Stock</div>
                        <div className="text-xs text-gray-500 mt-1">Decrease inventory count</div>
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
                          {item.sku} - {item.product_name} ({item.warehouse_name}) - On Hand: {item.quantity_on_hand}
                        </option>
                      ))}
                    </select>
                    {selectedInventory && (
                      <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Current On Hand:</span>
                            <span className="ml-2 font-semibold text-gray-900">
                              {selectedInventory.quantity_on_hand}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500">Available:</span>
                            <span className="ml-2 font-semibold text-green-600">
                              {selectedInventory.quantity_available}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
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
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter quantity"
                    />
                    {selectedInventory && quantity > 0 && (
                      <p className="mt-2 text-sm">
                        {adjustmentType === 'add' ? (
                          <span className="text-green-600">
                            New on hand: {selectedInventory.quantity_on_hand + quantity}
                          </span>
                        ) : (
                          <span className="text-red-600">
                            New on hand: {selectedInventory.quantity_on_hand - quantity}
                          </span>
                        )}
                      </p>
                    )}
                  </div>

                  {/* Reason Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reason Category *
                    </label>
                    <select
                      value={reasonCategory}
                      onChange={(e) => setReasonCategory(e.target.value)}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select reason...</option>
                      {reasonCategories[adjustmentType].map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Additional Notes */}
                  {reasonCategory === 'other' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Additional Notes *
                      </label>
                      <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        required
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Provide detailed reason for adjustment..."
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
                    disabled={loading || !selectedItem || quantity <= 0 || !reasonCategory}
                    className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition ${
                      adjustmentType === 'add'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-red-600 hover:bg-red-700'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {loading ? 'Processing...' : `${adjustmentType === 'add' ? 'Add' : 'Remove'} ${quantity} Units`}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Info Panel */}
          <div className="space-y-6">
            {/* Common Reasons */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Common Adjustments</h3>
              <div className="space-y-3">
                <div className="text-sm">
                  <div className="font-semibold text-green-600 mb-1">➕ Add Stock</div>
                  <ul className="text-gray-600 space-y-1 ml-4">
                    <li>• Found during inventory count</li>
                    <li>• Customer returns</li>
                    <li>• Count corrections</li>
                  </ul>
                </div>
                <div className="text-sm">
                  <div className="font-semibold text-red-600 mb-1">➖ Remove Stock</div>
                  <ul className="text-gray-600 space-y-1 ml-4">
                    <li>• Damaged goods</li>
                    <li>• Lost or stolen items</li>
                    <li>• Expired products</li>
                    <li>• Shrinkage</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Best Practices */}
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Best Practices</h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li>• Always provide detailed reasons</li>
                <li>• Double-check quantities before submitting</li>
                <li>• Document with photos if needed</li>
                <li>• Review movement history regularly</li>
                <li>• Investigate large discrepancies</li>
              </ul>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Links</h3>
              <div className="space-y-2">
                <button
                  onClick={() => router.push('/admin/inventory/movements')}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition"
                >
                  📋 View Adjustment History
                </button>
                <button
                  onClick={() => router.push('/admin/inventory/operations')}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition"
                >
                  🔒 Stock Operations
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </InventoryLayout>
  );
}

