import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function Reports() {
  const [vendors, setVendors] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const { data: vData } = await db.getVendors();
      const { data: poData } = await db.getPurchaseOrders();
      setVendors(vData);
      setPurchaseOrders(poData);
      setLoading(false);
    }
    loadData();
  }, []);

  // Calculate sum totals for categories
  const categorySums = {
    'Hardware': 420000,
    'Furniture': 280000,
    'Stationery': 95000,
    'Logistics': 45000
  };

  // Add dynamic PO amounts if they correspond to categories
  purchaseOrders.forEach(po => {
    const v = vendors.find(item => item.id === po.vendor_id);
    if (v) {
      const cat = v.category === 'Logistics & Freight' ? 'Logistics' : 
                  v.category === 'IT Infrastructure' ? 'Hardware' : 
                  v.category === 'Office Supplies' ? 'Stationery' : v.category;
      
      if (categorySums[cat] !== undefined) {
        categorySums[cat] += po.total_amount;
      } else {
        categorySums[cat] = po.total_amount;
      }
    }
  });

  const categoryLabels = Object.keys(categorySums);
  const categoryDataValues = Object.values(categorySums);

  // Category Spend Doughnut Chart
  const doughnutData = {
    labels: categoryLabels,
    datasets: [
      {
        data: categoryDataValues,
        backgroundColor: [
          '#3525cd', // Primary
          '#0051d5', // Secondary
          '#7e3000', // Tertiary
          '#777587'  // Outline
        ],
        hoverOffset: 4
      }
    ]
  };

  // Top Vendors Bar Chart
  const barData = {
    labels: ['FactCore Ltd', 'Infa Supplies', 'Office Supplies', 'Acme Logistics'],
    datasets: [
      {
        label: 'Spend volume ($)',
        data: [425000, 310000, 198000, 125000],
        backgroundColor: '#3525cd',
        borderRadius: 4
      }
    ]
  };

  const handleExport = (format) => {
    alert(`Export simulation: Fetching spreadsheet records and preparing ${format} download package...`);
  };

  if (loading) return <p className="text-center p-8">Loading reports engine...</p>;

  return (
    <div className="max-w-[1200px] mx-auto flex flex-col gap-gutter">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant pb-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface font-semibold capitalize">
            Reports &amp; Analytics
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant dark:text-surface-variant mt-1">
            Procurement Insights: evaluate monthly trends, spending category divisions, and supplier rankings.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => handleExport('PDF')}
            className="px-3.5 py-2 border border-outline-variant dark:border-outline text-on-surface dark:text-inverse-on-surface font-semibold text-xs rounded-lg hover:bg-surface-container-high transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span> Export PDF
          </button>
          <button
            onClick={() => handleExport('Excel')}
            className="px-3.5 py-2 bg-primary-container text-on-primary font-semibold text-xs rounded-lg hover:bg-primary transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">download</span> Export Excel
          </button>
        </div>
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter text-center">
        <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-4 rounded-xl shadow-sm">
          <p className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-outline tracking-wider">Total Spend Volume</p>
          <p className="text-2xl font-bold text-primary dark:text-inverse-primary mt-1 font-mono">$1.24M</p>
        </div>
        <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-4 rounded-xl shadow-sm">
          <p className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-outline tracking-wider">Active Suppliers</p>
          <p className="text-2xl font-bold text-on-surface dark:text-inverse-on-surface mt-1">28</p>
        </div>
        <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-4 rounded-xl shadow-sm">
          <p className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-outline tracking-wider">Fulfillment Rate</p>
          <p className="text-2xl font-bold text-on-surface dark:text-inverse-on-surface mt-1 font-mono">96%</p>
        </div>
        <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-4 rounded-xl shadow-sm">
          <p className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-outline tracking-wider">Pending Quotes</p>
          <p className="text-2xl font-bold text-error mt-1 font-mono">3</p>
        </div>
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Doughnut Category (Col 5) */}
        <div className="lg:col-span-5 bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-card-padding rounded-xl shadow-sm flex flex-col justify-between items-center text-center">
          <div className="w-full text-left border-b border-outline-variant pb-2 mb-4">
            <h3 className="font-headline-md text-xs font-bold uppercase text-on-surface-variant dark:text-surface-variant">Spend By Category</h3>
          </div>
          <div className="w-48 h-48">
            <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
          <div className="grid grid-cols-2 gap-4 w-full text-xs font-semibold mt-4 border-t border-outline-variant pt-3">
            {categoryLabels.map((label, idx) => (
              <div key={label} className="flex items-center gap-1.5 justify-center">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: doughnutData.datasets[0].backgroundColor[idx] }}></span>
                <span className="text-on-surface-variant capitalize">{label}</span>
                <span className="font-mono text-on-surface">
                  {((categorySums[label] / categoryDataValues.reduce((a,b)=>a+b,0))*100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Vendors (Col 7) */}
        <div className="lg:col-span-7 bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-card-padding rounded-xl shadow-sm">
          <div className="border-b border-outline-variant pb-2 mb-4">
            <h3 className="font-headline-md text-xs font-bold uppercase text-on-surface-variant dark:text-surface-variant">Top Vendors by Volume</h3>
          </div>
          <div className="h-64 w-full">
            <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      </div>

      {/* Performance Summary Grid */}
      <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline rounded-xl overflow-hidden shadow-sm">
        <div className="p-card-padding border-b border-outline-variant">
          <h3 className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface font-semibold">Vendor Quality Rankings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F1F5F9] dark:bg-surface-container-high border-b border-outline-variant dark:border-outline font-label-md text-label-md text-on-surface-variant dark:text-surface-variant uppercase tracking-wider">
                <th className="p-table-cell-padding">Supplier</th>
                <th className="p-table-cell-padding">Total Spend</th>
                <th className="p-table-cell-padding">On-Time Delivery</th>
                <th className="p-table-cell-padding">Compliance Rating</th>
              </tr>
            </thead>
            <tbody className="font-table-data text-table-data text-on-surface dark:text-inverse-on-surface">
              <tr className="border-b border-outline-variant dark:border-outline/40">
                <td className="p-table-cell-padding font-semibold">FactCore Ltd</td>
                <td className="p-table-cell-padding font-mono">$425,000</td>
                <td className="p-table-cell-padding">98%</td>
                <td className="p-table-cell-padding">4.8 / 5.0 ★</td>
              </tr>
              <tr className="border-b border-outline-variant dark:border-outline/40">
                <td className="p-table-cell-padding font-semibold">Infa Supplies</td>
                <td className="p-table-cell-padding font-mono">$310,000</td>
                <td className="p-table-cell-padding">94%</td>
                <td className="p-table-cell-padding">4.2 / 5.0 ★</td>
              </tr>
              <tr className="border-b border-outline-variant dark:border-outline/40">
                <td className="p-table-cell-padding font-semibold">Office Supplies Ltd</td>
                <td className="p-table-cell-padding font-mono">$198,000</td>
                <td className="p-table-cell-padding">92%</td>
                <td className="p-table-cell-padding">4.0 / 5.0 ★</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
