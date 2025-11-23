import React from 'react';
import AdminLayout from '@/components/AdminLayout';
import AdminChatDashboard from '@/components/AdminChatDashboard';

export default function AdminChatPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Live Chat Management</h1>
            <p className="text-slate-600 mt-1">
              Respond to customer inquiries in real-time
            </p>
          </div>
        </div>

        <AdminChatDashboard />
      </div>
    </AdminLayout>
  );
}
