import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function AdminPortal() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    // Auto-login for development
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
      localStorage.setItem('token', 'dev-token-' + Date.now());
    }
    setMounted(true);
  }, []);

  return (
    <>
      <Head>
        <title>Admin Portal - DH Ventures</title>
        <meta name="description" content="DH Ventures Admin Control Center" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-slate-600 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        {/* Header */}
        <div className="relative z-10 backdrop-blur-md bg-black/20 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-4 transition-all duration-1000 ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
                <img src="/DH Logo.png" alt="DH Ventures" className="h-28 w-auto object-contain" />
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
                    DH Ventures Admin
                  </h1>
                  <p className="mt-2 text-lg text-cyan-200">Tech Management System</p>
                </div>
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  // Auto-login - router.push commented out
                }}
                className="group px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-200 hover:text-white border border-red-500/50 rounded-xl transition-all duration-300 backdrop-blur-sm"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          
          <div className={`text-center mb-12 transition-all duration-700 ${expanded ? 'opacity-0 -translate-y-10 h-0' : 'opacity-100 translate-y-0 mb-12'}`}>
            <h2 className={`text-5xl font-black text-white mb-4 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              Choose Your System
            </h2>
            <p className={`text-xl text-cyan-200 transition-all duration-700 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              Click the center to access portals
            </p>
          </div>

          {/* Galaxy/Orbital Cards Layout */}
          <div className={`relative flex items-center justify-center transition-all duration-700 ${expanded ? 'min-h-[800px]' : 'min-h-[600px]'}`}>
            
            {/* Central Logo Circle */}
            <div 
              onClick={() => setExpanded(!expanded)}
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer transform transition-all duration-700 ${
                expanded ? 'scale-90 z-30' : 'scale-100 z-30'
              } ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
            >
              <div className="relative w-80 h-80 bg-gradient-to-br from-slate-800 to-slate-900 rounded-full shadow-2xl border-4 border-slate-700 hover:border-cyan-400 hover:scale-105 transition-all">
                {/* Glow Effect */}
                <div className={`absolute inset-0 rounded-full transition-all duration-700 ${expanded ? 'bg-cyan-400/30 blur-3xl' : 'bg-slate-600/20 blur-2xl hover:bg-cyan-400/20 hover:blur-3xl'}`}></div>
                
                {/* Rotating Ring */}
                <div className={`absolute inset-0 rounded-full border-2 border-dashed transition-all duration-1000 ${expanded ? 'border-cyan-400 animate-spin-slow' : 'border-slate-600 hover:border-cyan-400'}`} style={{ animationDuration: '20s' }}></div>
                
                {/* Content */}
                <div className="relative h-full flex flex-col items-center justify-center p-8 -mt-6">
                  <img 
                    src="/DH Logo.png" 
                    alt="DH Ventures" 
                    className="h-48 w-auto object-contain mb-4" 
                  />
                  <h1 className="text-3xl font-black text-white text-center mb-2">
                    DH Ventures
                  </h1>
                  <p className="text-sm text-cyan-400 text-center font-medium">
                    {expanded ? 'Select System' : 'Click to Access'}
                  </p>
                  
                  {/* Pulse Animation */}
                  {!expanded && (
                    <div className="absolute inset-0 rounded-full border-4 border-cyan-400 animate-ping opacity-20"></div>
                  )}
                </div>
              </div>
            </div>

            {/* Orbital Ring Visualization */}
            {expanded && (
              <>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border-2 border-dashed border-cyan-500/30 rounded-full animate-spin-slow pointer-events-none" style={{ animationDuration: '30s' }}></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] border-2 border-dashed border-emerald-500/20 rounded-full animate-spin-slow pointer-events-none" style={{ animationDuration: '40s', animationDirection: 'reverse' }}></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border-2 border-dashed border-amber-500/20 rounded-full animate-spin-slow pointer-events-none" style={{ animationDuration: '50s' }}></div>
              </>
            )}

            {/* Top Card - Inventory (120 degrees) */}
            <div 
              onClick={() => router.push('/admin/inventory/advanced')}
              className={`absolute transition-all duration-1000 cursor-pointer z-20 ${
                expanded 
                  ? 'opacity-100 pointer-events-auto delay-300' 
                  : 'opacity-0 pointer-events-none scale-50'
              }`}
              style={{
                top: expanded ? '10%' : '50%',
                left: '50%',
                transform: expanded ? 'translate(-50%, 0)' : 'translate(-50%, -50%)',
                transition: 'all 1s cubic-bezier(0.34, 1.56, 0.64, 1)'
              }}
            >
              <div className="relative group">
                {/* Circular Card */}
                <div className="relative w-56 h-56 bg-gradient-to-br from-blue-500 via-cyan-500 to-blue-600 rounded-full shadow-2xl border-4 border-cyan-400/50 group-hover:scale-110 group-hover:border-cyan-300 transition-all duration-500">
                  
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-cyan-400 opacity-0 group-hover:opacity-30 blur-3xl transition-opacity rounded-full"></div>
                  
                  {/* Rotating Ring */}
                  <div className="absolute inset-0 rounded-full border-4 border-dashed border-white/15 group-hover:animate-spin-slow" style={{ animationDuration: '15s' }}></div>
                  
                  {/* Content */}
                  <div className="relative h-full flex flex-col items-center justify-center p-6 text-center">
                    {/* Icon */}
                    <div className="mb-3 p-4 bg-white/20 backdrop-blur-sm rounded-3xl group-hover:scale-110 transition-transform">
                      <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-2xl font-black text-white mb-2">Inventory</h3>
                    <span className="inline-block px-3 py-1 bg-white/30 rounded-full text-xs font-bold text-white mb-2">TECH STOCK</span>
                    
                    {/* Description */}
                    <p className="text-white/90 text-xs font-medium">
                      Track devices
                    </p>
                    
                    {/* Arrow indicator */}
                    <div className="mt-2 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Pulse Animation on Hover */}
                  <div className="absolute inset-0 rounded-full border-4 border-cyan-300 opacity-0 group-hover:opacity-100 group-hover:animate-ping"></div>
                </div>
              </div>
            </div>

            {/* Bottom Left Card - Management (240 degrees) */}
            <div 
              onClick={() => router.push('/admin/management')}
              className={`absolute transition-all duration-1000 cursor-pointer z-20 ${
                expanded 
                  ? 'opacity-100 pointer-events-auto delay-400' 
                  : 'opacity-0 pointer-events-none scale-50'
              }`}
              style={{
                top: expanded ? '65%' : '50%',
                left: expanded ? '20%' : '50%',
                transform: 'translate(-50%, -50%)',
                transition: 'all 1s cubic-bezier(0.34, 1.56, 0.64, 1)'
              }}
            >
              <div className="relative group">
                {/* Circular Card */}
                <div className="relative w-56 h-56 bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 rounded-full shadow-2xl border-4 border-emerald-400/50 group-hover:scale-110 group-hover:border-emerald-300 transition-all duration-500">
                  
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-emerald-400 opacity-0 group-hover:opacity-30 blur-3xl transition-opacity rounded-full"></div>
                  
                  {/* Rotating Ring */}
                  <div className="absolute inset-0 rounded-full border-4 border-dashed border-white/15 group-hover:animate-spin-slow" style={{ animationDuration: '15s' }}></div>
                  
                  {/* Content */}
                  <div className="relative h-full flex flex-col items-center justify-center p-6 text-center">
                    {/* Icon */}
                    <div className="mb-3 p-4 bg-white/20 backdrop-blur-sm rounded-3xl group-hover:scale-110 transition-transform">
                      <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-2xl font-black text-white mb-2">Management</h3>
                    <span className="inline-block px-3 py-1 bg-white/30 rounded-full text-xs font-bold text-white mb-2">WEB STORE</span>
                    
                    {/* Description */}
                    <p className="text-white/90 text-xs font-medium">
                      Orders & products
                    </p>
                    
                    {/* Arrow indicator */}
                    <div className="mt-2 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Pulse Animation on Hover */}
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-300 opacity-0 group-hover:opacity-100 group-hover:animate-ping"></div>
                </div>
              </div>
            </div>

            {/* Bottom Right Card - Physical Store (0 degrees) */}
            <div 
              onClick={() => router.push('/admin/tally')}
              className={`absolute transition-all duration-1000 cursor-pointer z-20 ${
                expanded 
                  ? 'opacity-100 pointer-events-auto delay-500' 
                  : 'opacity-0 pointer-events-none scale-50'
              }`}
              style={{
                top: expanded ? '65%' : '50%',
                left: expanded ? '80%' : '50%',
                transform: 'translate(-50%, -50%)',
                transition: 'all 1s cubic-bezier(0.34, 1.56, 0.64, 1)'
              }}
            >
              <div className="relative group">
                {/* Circular Card */}
                <div className="relative w-56 h-56 bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 rounded-full shadow-2xl border-4 border-amber-400/50 group-hover:scale-110 group-hover:border-amber-300 transition-all duration-500">
                  
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-amber-400 opacity-0 group-hover:opacity-30 blur-3xl transition-opacity rounded-full"></div>
                  
                  {/* Rotating Ring */}
                  <div className="absolute inset-0 rounded-full border-4 border-dashed border-white/15 group-hover:animate-spin-slow" style={{ animationDuration: '15s' }}></div>
                  
                  {/* Content */}
                  <div className="relative h-full flex flex-col items-center justify-center p-6 text-center">
                    {/* Icon */}
                    <div className="mb-3 p-4 bg-white/20 backdrop-blur-sm rounded-3xl group-hover:scale-110 transition-transform">
                      <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-2xl font-black text-white mb-2">Physical Store</h3>
                    <span className="inline-block px-3 py-1 bg-white/30 rounded-full text-xs font-bold text-white mb-2">POS SYSTEM</span>
                    
                    {/* Description */}
                    <p className="text-white/90 text-xs font-medium">
                      In-store sales
                    </p>
                    
                    {/* Arrow indicator */}
                    <div className="mt-2 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Pulse Animation on Hover */}
                  <div className="absolute inset-0 rounded-full border-4 border-amber-300 opacity-0 group-hover:opacity-100 group-hover:animate-ping"></div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .animation-delay-200 {
          animation-delay: 200ms;
        }

        .animation-delay-400 {
          animation-delay: 400ms;
        }

        .animation-delay-600 {
          animation-delay: 600ms;
        }
        
        .bg-grid-pattern {
          background-image: 
            linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
          background-size: 50px 50px;
        }
      `}</style>
    </>
  );
}

