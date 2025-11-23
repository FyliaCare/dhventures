import { ReactNode } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>{title} - Afri-Mall Admin</title>
        <meta name="description" content="Afri-Mall Admin Dashboard" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Admin Navigation Bar */}
        <div className="bg-gray-900 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => router.push('/admin/portal')}
                  className="flex items-center gap-2 text-white hover:text-gray-300 transition"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  <span className="font-medium">Back to Portal</span>
                </button>
                <span className="text-gray-400">|</span>
                <span className="text-sm text-gray-300">Inventory Management System</span>
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  router.push('/auth/login');
                }}
                className="text-sm text-red-400 hover:text-red-300 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Page Header */}
        {(title || subtitle) && (
          <div className="bg-white shadow">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
                {subtitle && (
                  <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main>{children}</main>
      </div>
    </>
  );
}
