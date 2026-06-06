import React, { useState, useRef, useEffect } from 'react';

export default function Header({ onSearch, notificationsCount = 3, currentUser, setView }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotif, setShowNotif] = useState(false);
  const dropdownRef = useRef(null);

  const notifications = [
    { id: 1, text: 'Robert Davis approved quotation for Office Furniture RFQ.', time: '10 mins ago', icon: 'fact_check', bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
    { id: 2, text: 'New vendor registration: Infa Supplies pending review.', time: '1 hour ago', icon: 'person_add', bg: 'rgba(99,102,241,0.12)', color: '#6366f1' },
    { id: 3, text: 'RFQ deadline in 3 days: Office Furniture Procurement Q2.', time: '5 hours ago', icon: 'warning', bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
  ];

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const getRoleLabel = (r) => ({
    admin: 'Admin',
    procurement_officer: 'Procurement',
    manager: 'Manager',
    vendor: 'Vendor',
  }[r] || r);

  return (
    <header className="fixed top-0 right-0 left-64 h-16 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-7 z-40 shadow-sm">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
        <input
          type="text"
          placeholder="Search RFQs, vendors, quotations..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); onSearch?.(e.target.value); }}
          className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Supabase connection indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 text-success-600 dark:text-success-400 text-xs font-semibold">
          <div className="w-1.5 h-1.5 rounded-full bg-success-500 shadow-sm shadow-success-500/50" />
          Live
        </div>

        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-600 bg-transparent text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary-600 transition-all flex items-center justify-center"
            title="Notifications"
          >
            <span className="material-symbols-outlined text-xl">notifications</span>
            {notificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-danger-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white dark:border-gray-800">
                {notificationsCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-2 z-50">
              <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200 dark:border-gray-700 mb-2">
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Notifications</span>
                <span onClick={() => setShowNotif(false)} className="text-xs text-primary-600 dark:text-primary-400 cursor-pointer hover:underline">Mark all read</span>
              </div>
              {notifications.map(n => (
                <div key={n.id} className="flex gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: n.bg }}>
                    <span className="material-symbols-outlined text-base" style={{ color: n.color }}>{n.icon}</span>
                  </div>
                  <div>
                    <div className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed">{n.text}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Help */}
        <button
          onClick={() => alert('Contact admin for support.')}
          className="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-600 bg-transparent text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary-600 transition-all flex items-center justify-center"
          title="Help"
        >
          <span className="material-symbols-outlined text-xl">help_outline</span>
        </button>

        {/* Profile */}
        <button 
          onClick={() => setView('dashboard')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all cursor-pointer"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">{getInitials(currentUser?.full_name)}</span>
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{currentUser?.full_name}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide">{getRoleLabel(currentUser?.role)}</div>
          </div>
        </button>
      </div>
    </header>
  );
}
