import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard({ currentUser, setView }) {
  const [stats, setStats] = useState({
    activeRFQs: 0,
    pendingApprovals: 0,
    monthlySpend: 0,
    activeVendors: 0
  });
  const [recentRFQs, setRecentRFQs] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        const { data: rfqs } = await db.getRFQs();
        const { data: vendors } = await db.getVendors();
        const { data: quotes } = await db.getQuotations();
        const { data: logs } = await db.getLogs();
        const { data: pos } = await db.getPurchaseOrders();

        // Calculate statistics
        const activeRFQsCount = rfqs.filter(r => r.status === 'open').length;
        const pendingApprovalsCount = quotes.filter(q => q.status === 'submitted').length;
        const activeVendorsCount = vendors.filter(v => v.status === 'active').length;

        // Spend calculations
        const spend = pos.reduce((acc, curr) => acc + Number(curr.total_amount || 0), 0) + 1200000; // base seeded spend

        setStats({
          activeRFQs: activeRFQsCount,
          pendingApprovals: pendingApprovalsCount,
          monthlySpend: spend,
          activeVendors: activeVendorsCount
        });

        // Filter RFQs depending on role
        let displayRFQs = rfqs;
        if (currentUser.role === 'vendor') {
          // find vendor record linked to profile
          const vendorObj = vendors.find(v => v.profile_id === currentUser.id);
          if (vendorObj) {
            displayRFQs = rfqs.filter(r => r.assigned_vendors && r.assigned_vendors.includes(vendorObj.id));
          } else {
            displayRFQs = [];
          }
        }

        setRecentRFQs(displayRFQs.slice(0, 4));
        setActivities(logs.slice(0, 5));
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [currentUser]);

  // Chart Setup: Spend Trend
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        fill: true,
        label: 'Procurement Spend ($)',
        data: [850000, 920000, 1100000, 990000, 1200000, stats.monthlySpend],
        borderColor: '#3525cd',
        backgroundColor: 'rgba(53, 37, 205, 0.1)',
        tension: 0.3,
        borderWidth: 2,
        pointRadius: 4,
        pointBackgroundColor: '#3525cd'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => `$${context.parsed.y.toLocaleString()}`
        }
      }
    },
    scales: {
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        },
        ticks: {
          callback: (value) => `$${(value / 1000).toFixed(0)}k`
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return <span className="bg-secondary-50 dark:bg-secondary-900/20 text-secondary-600 dark:text-secondary-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Open</span>;
      case 'draft':
        return <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Draft</span>;
      case 'closed':
        return <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Closed</span>;
      default:
        return <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">{status}</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Dashboard Overview
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Welcome back, {currentUser?.full_name}. Here is the overview of your procurement operations.
          </p>
        </div>

        {currentUser.role !== 'vendor' && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setView('create_rfq')}
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <span className="material-symbols-outlined text-lg">add_circle</span>
              Create RFQ
            </button>
            <button
              onClick={() => setView('vendors')}
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <span className="material-symbols-outlined text-lg">person_add</span>
              Add Vendor
            </button>
          </div>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 flex flex-col justify-between h-32 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Active RFQs</span>
            <span className="material-symbols-outlined text-primary-600">request_quote</span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.activeRFQs}</span>
            <span className="flex items-center text-secondary-600 text-xs font-medium gap-1 bg-secondary-50 dark:bg-secondary-900/20 px-2 py-1 rounded-full">
              <span className="material-symbols-outlined text-sm">trending_up</span> Live
            </span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 flex flex-col justify-between h-32 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Pending Approvals</span>
            <span className="material-symbols-outlined text-danger-600">fact_check</span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.pendingApprovals}</span>
            {stats.pendingApprovals > 0 ? (
              <span className="flex items-center text-danger-600 text-xs font-medium gap-1 bg-danger-50 dark:bg-danger-900/20 px-2 py-1 rounded-full">
                <span className="material-symbols-outlined text-sm">priority_high</span> Action Needed
              </span>
            ) : (
              <span className="flex items-center text-gray-500 dark:text-gray-400 text-xs font-medium gap-1">
                <span className="material-symbols-outlined text-sm">done_all</span> All Cleared
              </span>
            )}
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 flex flex-col justify-between h-32 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total spend</span>
            <span className="material-symbols-outlined text-gray-500 dark:text-gray-400">payments</span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              ${(stats.monthlySpend / 1000000).toFixed(2)}M
            </span>
            <span className="flex items-center text-gray-500 dark:text-gray-400 text-xs font-medium gap-1">
              <span className="material-symbols-outlined text-sm">trending_flat</span> 0% Month
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 flex flex-col justify-between h-32 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Active Vendors</span>
            <span className="material-symbols-outlined text-gray-500 dark:text-gray-400">storefront</span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.activeVendors}</span>
            <span className="flex items-center text-secondary-600 text-xs font-medium gap-1 bg-secondary-50 dark:bg-secondary-900/20 px-2 py-1 rounded-full">
              <span className="material-symbols-outlined text-sm">add</span> Verified
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts & Table Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Spending Chart Card (Left) */}
        <div className="lg:col-span-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Spending Trends</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Procurement spending volume over the last 6 months</p>
            </div>
            <span className="material-symbols-outlined text-primary-600">show_chart</span>
          </div>
          <div className="h-64 w-full">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Audit Trails / Timeline Widget (Right) */}
        <div className="lg:col-span-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
            Recent Activity
          </h3>
          <div className="space-y-4 relative">
            <div className="absolute left-3.5 top-4 bottom-4 w-px bg-gray-200 dark:bg-gray-700"></div>
            {activities.length > 0 ? (
              activities.map((act) => (
                <div key={act.id} className="flex gap-4 relative z-10 text-xs">
                  <div className="w-7 h-7 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0 border border-primary-200 dark:border-primary-800">
                    <span className="material-symbols-outlined text-sm">history</span>
                  </div>
                  <div>
                    <p className="text-gray-900 dark:text-gray-100 leading-normal">
                      <span className="font-semibold">{act.username}</span> {act.action}
                    </p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No logs recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent RFQs Table */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            {currentUser.role === 'vendor' ? 'My Assigned RFQs' : 'Recent Requests for Quotation (RFQs)'}
          </h3>
          <button
            onClick={() => setView('rfqs')}
            className="text-sm text-primary-600 dark:text-primary-400 hover:underline font-medium"
          >
            View All RFQs
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-900 dark:text-gray-100">
              {recentRFQs.length > 0 ? (
                recentRFQs.map(rfq => (
                  <tr key={rfq.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-4 py-3 font-semibold">{rfq.id.substring(0, 12)}</td>
                    <td className="px-4 py-3 capitalize">{rfq.title}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{rfq.deadline}</td>
                    <td className="px-4 py-3">{getStatusBadge(rfq.status)}</td>
                    <td className="px-4 py-3 text-right">
                      {currentUser.role === 'vendor' ? (
                        <button
                          onClick={() => setView('quotations')}
                          className="text-xs bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-semibold px-3 py-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-all"
                        >
                          Bid Quotation
                        </button>
                      ) : (
                        <button
                          onClick={() => setView('rfqs')}
                          className="text-xs bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-3 py-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
                        >
                          View Details
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No RFQs available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
