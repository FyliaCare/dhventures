import React from 'react';
import ManagementLayout from '@/components/ManagementLayout';
import AdminChatDashboard from '@/components/AdminChatDashboard';

export default function ManagementChatPage() {
  return (
    <ManagementLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Customer Support Chat</h1>
            <p className="text-slate-600 mt-1">
              Manage all customer conversations from one place
            </p>
          </div>
        </div>

        <AdminChatDashboard />
      </div>
    </ManagementLayout>
  );
}
