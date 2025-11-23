import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '@/components/InventoryLayout';

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  entity: string;
  details: string;
  ip_address: string;
}

export default function AuditLogs() {
  const router = useRouter();
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Auto-login - router.push commented out
      return;
    }
    setLogs([
      {
        id: '1',
        timestamp: '2024-11-19 15:42:18',
        user: 'john.doe@afrimall.com',
        action: 'CREATE',
        entity: 'Stock Adjustment',
        details: 'Created adjustment ADJ-2024-003 for 5 units',
        ip_address: '192.168.1.100',
      },
      {
        id: '2',
        timestamp: '2024-11-19 15:30:52',
        user: 'jane.smith@afrimall.com',
        action: 'UPDATE',
        entity: 'Shop',
        details: 'Updated Main Shop capacity to 10000',
        ip_address: '192.168.1.101',
      },
    ]);
  }, []);

  return (
    <InventoryLayout>
      <Head><title>Audit Logs - DH Ventures</title></Head>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
          <p className="text-gray-600 mt-1">Comprehensive audit trail of all system activities</p>
        </div>
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Timestamp</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">User</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Entity</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Details</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-mono">{log.timestamp}</td>
                  <td className="px-6 py-4 text-sm">{log.user}</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 text-xs font-bold bg-blue-100 text-blue-800 rounded">{log.action}</span></td>
                  <td className="px-6 py-4 text-sm font-medium">{log.entity}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{log.details}</td>
                  <td className="px-6 py-4 text-sm font-mono">{log.ip_address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </InventoryLayout>
  );
}

