import React, { useEffect, useState } from 'react';
import { db } from './services/db';

// Component & Layout Imports
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SupabaseConfigModal from './components/SupabaseConfigModal';

// View Imports
import Login from './views/Login';
import Registration from './views/Registration';
import Dashboard from './views/Dashboard';
import Vendors from './views/Vendors';
import CreateRFQ from './views/CreateRFQ';
import SubmitQuotation from './views/SubmitQuotation';
import CompareQuotations from './views/CompareQuotations';
import ApprovalWorkflow from './views/ApprovalWorkflow';
import PurchaseOrders from './views/PurchaseOrders';
import Invoices from './views/Invoices';
import ActivityLogs from './views/ActivityLogs';
import Reports from './views/Reports';
import RFQs from './views/RFQs';
import Quotations from './views/Quotations';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setView] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [reloadKey, setReloadKey] = useState(0); // force state refresh

  // Session check on boot
  useEffect(() => {
    const user = db.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    } else {
      setView('dashboard'); // resets default
    }
  }, []);

  // Theme Sync
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleLogout = () => {
    db.logout();
    setCurrentUser(null);
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Switch Views depending on state routing
  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard currentUser={currentUser} setView={setView} key={reloadKey} />;
      case 'vendors':
        return <Vendors currentUser={currentUser} key={reloadKey} />;
      case 'rfqs':
        return <RFQs currentUser={currentUser} setView={setView} key={reloadKey} />;
      case 'create_rfq':
        return <CreateRFQ setView={setView} key={reloadKey} />;
      case 'quotations':
        return <Quotations currentUser={currentUser} setView={setView} key={reloadKey} />;
      case 'submit_quotation':
        return <SubmitQuotation currentUser={currentUser} key={reloadKey} />;
      case 'approvals':
        return <CompareQuotations currentUser={currentUser} setView={setView} key={reloadKey} />;
      case 'purchase_orders':
        return <PurchaseOrders currentUser={currentUser} setView={setView} key={reloadKey} />;
      case 'invoices':
        return <Invoices currentUser={currentUser} key={reloadKey} />;
      case 'reports':
        return <Reports key={reloadKey} />;
      case 'activity':
        return <ActivityLogs key={reloadKey} />;
      default:
        return <Dashboard currentUser={currentUser} setView={setView} key={reloadKey} />;
    }
  };

  const forceDataReload = () => {
    setReloadKey(prev => prev + 1);
  };

  // Auth Guard
  if (!currentUser) {
    if (currentView === 'register') {
      return <Registration onRegisterSuccess={handleLoginSuccess} setView={setView} />;
    }
    return <Login onLoginSuccess={handleLoginSuccess} setView={setView} />;
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen flex transition-colors duration-200">
      
      {/* Sidebar Nav */}
      <Sidebar
        currentView={currentView === 'db_settings' ? 'dashboard' : currentView}
        setView={(v) => {
          if (v === 'db_settings') {
            setShowConfigModal(true);
          } else {
            setView(v);
          }
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        toggleDarkMode={toggleDarkMode}
        isDarkMode={isDarkMode}
      />

      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        
        {/* Top App Header */}
        <Header
          notificationsCount={currentUser.role === 'manager' ? 2 : 1}
          currentUser={currentUser}
          setView={setView}
        />

        {/* Dynamic Main view */}
        <main className="flex-1 mt-16 p-6 bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
          <div className="max-w-7xl mx-auto">
            {renderCurrentView()}
          </div>
        </main>
      </div>

      {/* Supabase configuration database modal */}
      <SupabaseConfigModal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        onConfigUpdated={forceDataReload}
      />
    </div>
  );
}
