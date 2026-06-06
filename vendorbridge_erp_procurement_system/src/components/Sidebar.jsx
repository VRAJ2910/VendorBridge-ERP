import React from 'react';

export default function Sidebar({ currentView, setView, currentUser, onLogout, toggleDarkMode, isDarkMode }) {
  const role = currentUser?.role || 'vendor';

  const navItems = [
    { id: 'dashboard',      label: 'Dashboard',       icon: 'dashboard',     roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { id: 'vendors',        label: 'Vendors',          icon: 'storefront',    roles: ['admin', 'procurement_officer', 'manager'] },
    { id: 'rfqs',           label: 'RFQs',             icon: 'request_quote', roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { id: 'quotations',     label: 'Quotations',       icon: 'description',   roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { id: 'approvals',      label: 'Approvals',        icon: 'fact_check',    roles: ['admin', 'manager'] },
    { id: 'purchase_orders',label: 'Purchase Orders',  icon: 'shopping_cart', roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { id: 'invoices',       label: 'Invoices',         icon: 'receipt_long',  roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { id: 'reports',        label: 'Reports',          icon: 'bar_chart',     roles: ['admin', 'procurement_officer', 'manager'] },
    { id: 'activity',       label: 'Activity',         icon: 'history',       roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
  ];

  const visibleItems = navItems.filter(item => item.roles.includes(role));

  const getRoleLabel = (r) => ({
    admin: 'Administrator',
    procurement_officer: 'Procurement Officer',
    manager: 'Manager / Approver',
    vendor: 'Supplier Partner',
  }[r] || r);

  const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <nav className="fixed left-0 top-0 bottom-0 w-64 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 border-r border-gray-700 flex flex-col z-50">
      {/* Brand */}
      <div className="p-5 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg">
            <span className="material-symbols-outlined text-white text-lg">hub</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-base tracking-tight">VendorBridge</h1>
            <p className="text-gray-400 text-xs uppercase tracking-wider">Enterprise ERP</p>
          </div>
        </div>
      </div>

      {/* User Card */}
      <div className="p-4 border-b border-gray-700">
        <div className="bg-white/5 border border-white/10 rounded-lg p-2.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">{getInitials(currentUser?.full_name)}</span>
          </div>
          <div className="min-w-0">
            <div className="text-white text-xs font-semibold truncate">{currentUser?.full_name}</div>
            <div className="text-gray-400 text-xs truncate">{getRoleLabel(role)}</div>
          </div>
        </div>
      </div>

      {/* CTA Button */}
      {(role === 'procurement_officer' || role === 'admin') && (
        <div className="p-4">
          <button 
            onClick={() => setView('create_rfq')}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg px-4 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary-500/25 transition-all duration-200"
          >
            <span className="material-symbols-outlined text-base">add_circle</span>
            New RFQ Request
          </button>
        </div>
      )}

      {/* Nav Links */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-3 py-2">Navigation</div>
        {visibleItems.map(item => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left mb-1 ${
                isActive 
                  ? 'bg-primary-500/20 text-white font-semibold' 
                  : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className={`material-symbols-outlined text-lg ${isActive ? 'text-primary-400' : ''}`}>{item.icon}</span>
              {item.label}
              {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-400" />}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-700">
        <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-3 py-2">Settings</div>
        <button
          onClick={toggleDarkMode}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition-all duration-150 text-left"
        >
          <span className="material-symbols-outlined text-lg">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
          {isDarkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-150 text-left"
        >
          <span className="material-symbols-outlined text-lg">logout</span>
          Sign Out
        </button>
      </div>
    </nav>
  );
}
