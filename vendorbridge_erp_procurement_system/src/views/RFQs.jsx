import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function RFQs({ currentUser, setView }) {
  const [rfqs, setRfqs] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRFQ, setSelectedRFQ] = useState(null);

  const loadRFQs = async () => {
    setLoading(true);
    const { data: rfqsData } = await db.getRFQs();
    const { data: vendorsData } = await db.getVendors();
    setVendors(vendorsData);

    let displayRFQs = rfqsData;
    if (currentUser.role === 'vendor') {
      const vendorObj = vendorsData.find(v => v.profile_id === currentUser.id);
      if (vendorObj) {
        displayRFQs = rfqsData.filter(r => r.assigned_vendors && r.assigned_vendors.includes(vendorObj.id));
      } else {
        displayRFQs = [];
      }
    }
    setRfqs(displayRFQs);
    setLoading(false);
  };

  useEffect(() => {
    loadRFQs();
  }, [currentUser]);

  const getVendorNames = (assignedIds) => {
    if (!assignedIds || assignedIds.length === 0) return 'No assigned vendors';
    return assignedIds
      .map(id => vendors.find(v => v.id === id)?.vendor_name)
      .filter(Boolean)
      .join(', ');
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

  if (loading) return <p className="text-center p-8 text-gray-500 dark:text-gray-400">Loading RFQs registry...</p>;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 capitalize">
            Requests for Quotations (RFQs)
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Browse and audit commercial quotes proposals requested from vendor partners.
          </p>
        </div>

        {(currentUser.role === 'procurement_officer' || currentUser.role === 'admin') && (
          <button
            onClick={() => setView('create_rfq')}
            className="px-4 py-2 bg-primary-500 text-white hover:bg-primary-600 transition-colors rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            Create RFQ
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <th className="px-4 py-3">ID Reference</th>
                <th className="px-4 py-3">RFQ Title</th>
                <th className="px-4 py-3">Assigned Suppliers</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-900 dark:text-gray-100">
              {rfqs.length > 0 ? (
                rfqs.map(rfq => (
                  <tr key={rfq.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-4 py-3 font-bold">{rfq.id.substring(0, 8)}...</td>
                    <td className="px-4 py-3 capitalize font-semibold">{rfq.title}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-xs truncate" title={getVendorNames(rfq.assigned_vendors)}>
                      {getVendorNames(rfq.assigned_vendors)}
                    </td>
                    <td className="px-4 py-3 font-mono text-gray-500 dark:text-gray-400">{rfq.deadline}</td>
                    <td className="px-4 py-3">{getStatusBadge(rfq.status)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedRFQ(rfq)}
                        className="text-xs bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-3 py-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No Requests for Quotation logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RFQ Detail Modal */}
      {selectedRFQ && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl max-w-xl w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-600">request_quote</span>
                RFQ Details Reference
              </h3>
              <button onClick={() => setSelectedRFQ(null)} className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-2 py-0.5 rounded uppercase">
                  RFQ ID: {selectedRFQ.id}
                </span>
                <h4 className="text-base font-bold text-gray-900 dark:text-gray-100 capitalize mt-1.5">{selectedRFQ.title}</h4>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mt-1">{selectedRFQ.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-200 dark:border-gray-700 py-3">
                <div>
                  <p className="font-bold text-gray-500 dark:text-gray-400 uppercase text-[10px]">Deadline Date</p>
                  <p className="font-mono mt-0.5 font-bold text-gray-900 dark:text-gray-100">{selectedRFQ.deadline}</p>
                </div>
                <div>
                  <p className="font-bold text-gray-500 dark:text-gray-400 uppercase text-[10px]">Processing Status</p>
                  <div className="mt-0.5">{getStatusBadge(selectedRFQ.status)}</div>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <p className="font-bold text-gray-500 dark:text-gray-400 uppercase text-[10px] mb-2">Requested Product Items</p>
                <table className="w-full text-left border-collapse border border-gray-200 dark:border-gray-700 rounded">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 font-bold text-gray-500 dark:text-gray-400">
                      <th className="py-1.5 px-3">Product Description</th>
                      <th className="py-1.5 px-3 text-right">Required Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedRFQ.items?.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-200 dark:border-gray-700">
                        <td className="py-1.5 px-3 font-semibold text-gray-900 dark:text-gray-100">{item.product_name}</td>
                        <td className="py-1.5 px-3 text-right text-gray-900 dark:text-gray-100">{item.qty} {item.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Vendors */}
              <div>
                <p className="font-bold text-gray-500 dark:text-gray-400 uppercase text-[10px] mb-1">Assigned Vendor list</p>
                <p className="text-gray-900 dark:text-gray-100 font-semibold bg-gray-50 dark:bg-gray-700 p-2.5 rounded border border-gray-200 dark:border-gray-600">
                  {getVendorNames(selectedRFQ.assigned_vendors)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
