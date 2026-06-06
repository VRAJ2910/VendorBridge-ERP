import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function Quotations({ currentUser, setView }) {
  const [quotations, setQuotations] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState(null);

  const loadQuotations = async () => {
    setLoading(true);
    const { data: quotesData } = await db.getQuotations();
    const { data: vendorsData } = await db.getVendors();
    const { data: rfqsData } = await db.getRFQs();

    setVendors(vendorsData);
    setRfqs(rfqsData);

    // Filtration
    let displayQuotes = quotesData;
    if (currentUser.role === 'vendor') {
      const vendorObj = vendorsData.find(v => v.profile_id === currentUser.id);
      if (vendorObj) {
        displayQuotes = quotesData.filter(q => q.vendor_id === vendorObj.id);
      } else {
        displayQuotes = [];
      }
    }
    setQuotations(displayQuotes);
    setLoading(false);
  };

  useEffect(() => {
    loadQuotations();
  }, [currentUser]);

  const getVendorName = (vendorId) => {
    return vendors.find(v => v.id === vendorId)?.vendor_name || 'Unknown Supplier';
  };

  const getRfqTitle = (rfqId) => {
    return rfqs.find(r => r.id === rfqId)?.title || 'RFQ Request';
  };

  const getRfqItemName = (rfqId, rfqItemId) => {
    const rfq = rfqs.find(r => r.id === rfqId);
    return rfq?.items?.find(i => i.id === rfqItemId)?.product_name || 'Line Item';
  };

  const getRfqItemQty = (rfqId, rfqItemId) => {
    const rfq = rfqs.find(r => r.id === rfqId);
    const item = rfq?.items?.find(i => i.id === rfqItemId);
    return item ? `${item.qty} ${item.unit}` : '1 qty';
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'submitted':
        return <span className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Submitted</span>;
      case 'approved':
        return <span className="bg-success-50 dark:bg-success-900/20 text-success-600 dark:text-success-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Approved</span>;
      case 'rejected':
        return <span className="bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Rejected</span>;
      default:
        return <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">{status}</span>;
    }
  };

  if (loading) return <p className="text-center p-8 text-gray-500 dark:text-gray-400">Loading quotations ledger...</p>;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 capitalize">
            Quotations directory
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Browse supplier quotations, unit pricing offers, and delivery commitments.
          </p>
        </div>

        {currentUser.role === 'vendor' && (
          <button
            onClick={() => setView('submit_quotation')}
            className="px-4 py-2 bg-primary-500 text-white hover:bg-primary-600 transition-colors rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            Submit Quote
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <th className="px-4 py-3">Quote ID</th>
                <th className="px-4 py-3">RFQ Request</th>
                {currentUser.role !== 'vendor' && <th className="px-4 py-3">Vendor Supplier</th>}
                <th className="px-4 py-3">Delivery Days</th>
                <th className="px-4 py-3">Total Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-900 dark:text-gray-100">
              {quotations.length > 0 ? (
                quotations.map(quote => (
                  <tr key={quote.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-4 py-3 font-bold">{quote.id.substring(0, 8)}...</td>
                    <td className="px-4 py-3 capitalize font-semibold">{getRfqTitle(quote.rfq_id)}</td>
                    {currentUser.role !== 'vendor' && <td className="px-4 py-3">{getVendorName(quote.vendor_id)}</td>}
                    <td className="px-4 py-3 text-center">{quote.delivery_days} days</td>
                    <td className="px-4 py-3 font-mono font-bold">${quote.price.toLocaleString()}</td>
                    <td className="px-4 py-3">{getStatusBadge(quote.status)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedQuote(quote)}
                        className="text-xs bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-3 py-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={currentUser.role === 'vendor' ? '6' : '7'} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No quotations submitted.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quote Detail Modal */}
      {selectedQuote && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl max-w-xl w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-600">description</span>
                Quotation Detail Offer
              </h3>
              <button onClick={() => setSelectedQuote(null)} className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-2 py-0.5 rounded uppercase">
                  Quote Reference ID: {selectedQuote.id}
                </span>
                <h4 className="text-base font-bold text-gray-900 dark:text-gray-100 capitalize mt-1.5">{getRfqTitle(selectedQuote.rfq_id)}</h4>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Supplier: <span className="font-bold text-gray-900 dark:text-gray-100">{getVendorName(selectedQuote.vendor_id)}</span></p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-200 dark:border-gray-700 py-3">
                <div>
                  <p className="font-bold text-gray-500 dark:text-gray-400 uppercase text-[10px]">Delivery Commitment</p>
                  <p className="font-bold mt-0.5 text-gray-900 dark:text-gray-100">{selectedQuote.delivery_days} calendar days</p>
                </div>
                <div>
                  <p className="font-bold text-gray-500 dark:text-gray-400 uppercase text-[10px]">Offer status</p>
                  <div className="mt-0.5">{getStatusBadge(selectedQuote.status)}</div>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <p className="font-bold text-gray-500 dark:text-gray-400 uppercase text-[10px] mb-2">Item Pricing Breakdown</p>
                <table className="w-full text-left border-collapse border border-gray-200 dark:border-gray-700 rounded">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 font-bold text-gray-500 dark:text-gray-400">
                      <th className="py-1.5 px-3">Product Description</th>
                      <th className="py-1.5 px-3 text-center">Quantity</th>
                      <th className="py-1.5 px-3 text-right">Unit Price</th>
                      <th className="py-1.5 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedQuote.items?.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-200 dark:border-gray-700">
                        <td className="py-1.5 px-3 font-semibold text-gray-900 dark:text-gray-100">{getRfqItemName(selectedQuote.rfq_id, item.rfq_item_id)}</td>
                        <td className="py-1.5 px-3 text-center text-gray-900 dark:text-gray-100">{getRfqItemQty(selectedQuote.rfq_id, item.rfq_item_id)}</td>
                        <td className="py-1.5 px-3 text-right font-mono text-gray-900 dark:text-gray-100">${item.unit_price}</td>
                        <td className="py-1.5 px-3 text-right font-mono font-bold text-gray-900 dark:text-gray-100">${item.total_price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Grand Total */}
              <div className="flex justify-end pt-1">
                <div className="w-48 text-right font-semibold">
                  <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2 text-sm text-primary-600 dark:text-primary-400 font-bold">
                    <span className="text-gray-900 dark:text-gray-100">Grand Total:</span>
                    <span className="font-mono text-gray-900 dark:text-gray-100">${selectedQuote.price.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Remarks */}
              {selectedQuote.notes && (
                <div>
                  <p className="font-bold text-gray-500 dark:text-gray-400 uppercase text-[10px] mb-1">Remarks / Terms</p>
                  <p className="text-gray-900 dark:text-gray-100 font-semibold bg-gray-50 dark:bg-gray-700 p-2.5 rounded border border-gray-200 dark:border-gray-600 italic">
                    "{selectedQuote.notes}"
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
