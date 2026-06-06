import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function CompareQuotations({ currentUser, setView }) {
  const [rfqs, setRfqs] = useState([]);
  const [selectedRfq, setSelectedRfq] = useState(null);
  const [quotations, setQuotations] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Approval modal/remark states
  const [approvingQuote, setApprovingQuote] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [actionType, setActionType] = useState('approve'); // approve or reject

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const { data: rfqsData } = await db.getRFQs();
      const { data: vendorsData } = await db.getVendors();
      setRfqs(rfqsData.filter(r => r.status === 'open'));
      setVendors(vendorsData);
      setLoading(false);
    }
    loadData();
  }, []);

  const handleSelectRfq = async (rfq) => {
    setSelectedRfq(rfq);
    setLoading(true);
    const { data: quotesData } = await db.getQuotations(rfq.id);
    setQuotations(quotesData.filter(q => q.status === 'submitted'));
    setLoading(false);
  };

  const getVendorDetails = (vendorId) => {
    return vendors.find(v => v.id === vendorId) || {};
  };

  // Helper algorithms to highlight lowest price & fastest delivery
  const getLowestPrice = () => {
    if (quotations.length === 0) return 0;
    return Math.min(...quotations.map(q => q.price));
  };

  const getFastestDelivery = () => {
    if (quotations.length === 0) return 0;
    return Math.min(...quotations.map(q => q.delivery_days));
  };

  const getBestRating = () => {
    if (quotations.length === 0) return 0;
    const ratings = quotations.map(q => getVendorDetails(q.vendor_id).rating || 0);
    return Math.max(...ratings);
  };

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    if (!approvingQuote) return;

    const approvalPayload = {
      quotation_id: approvingQuote.id,
      approver_id: currentUser.id,
      remarks,
      status: actionType === 'approve' ? 'approved' : 'rejected',
      approved_date: new Date().toISOString()
    };

    const { error } = await db.approveQuotation(approvalPayload);
    if (error) {
      alert('Error updating approval status: ' + error);
    } else {
      alert(`Quotation successfully ${actionType}d!`);
      // Reset
      setApprovingQuote(null);
      setRemarks('');
      
      // Auto routing: if approved, take user to the Purchase Order view to check generated PO!
      if (actionType === 'approve') {
        // Automatically generate Purchase Order in database service
        const poPayload = {
          po_number: 'PO-2026-' + Math.floor(1000 + Math.random() * 9000),
          vendor_id: approvingQuote.vendor_id,
          quotation_id: approvingQuote.id,
          total_amount: approvingQuote.price,
          status: 'pending'
        };
        await db.createPurchaseOrder(poPayload);
        setView('purchase_orders');
      } else {
        // Refresh quotations
        handleSelectRfq(selectedRfq);
      }
    }
  };

  if (loading && rfqs.length === 0) return <p className="text-center p-8">Loading quotations comparison workspace...</p>;

  const lowestPriceVal = getLowestPrice();
  const fastestDeliveryVal = getFastestDelivery();
  const bestRatingVal = getBestRating();

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 capitalize">
          Quotation Comparison &amp; Approvals
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Perform side-by-side matrices evaluations of supplier proposals and log official sign-offs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* RFQs List Selection (Col 4) */}
        <div className="lg:col-span-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm h-fit">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-3 mb-4">
            Active RFQs for Review
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {rfqs.length > 0 ? (
              rfqs.map(rfq => (
                <button
                  key={rfq.id}
                  onClick={() => handleSelectRfq(rfq)}
                  className={`w-full text-left p-3 rounded-lg border text-sm leading-normal transition-all cursor-pointer ${
                    selectedRfq?.id === rfq.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 font-semibold'
                      : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <p className="font-semibold text-gray-900 dark:text-gray-100 capitalize truncate">{rfq.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Deadline: {rfq.deadline}</p>
                </button>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No active RFQs pending quotations review.</p>
            )}
          </div>
        </div>

        {/* Matrix comparison grid (Col 8) */}
        <div className="lg:col-span-8">
          {selectedRfq ? (
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 capitalize mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                  Quotation Comparison for: {selectedRfq.title}
                </h3>

                {quotations.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {quotations.map(quote => {
                      const vendor = getVendorDetails(quote.vendor_id);
                      const isLowestPrice = quote.price === lowestPriceVal;
                      const isFastestDelivery = quote.delivery_days === fastestDeliveryVal;
                      const isBestRating = (vendor.rating || 0) === bestRatingVal && bestRatingVal > 0;

                      return (
                        <div
                          key={quote.id}
                          className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                            isLowestPrice 
                              ? 'border-success-500 bg-success-50 dark:bg-success-900/20 shadow-sm'
                              : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50'
                          }`}
                        >
                          <div className="space-y-3">
                            {/* Vendor summary */}
                            <div>
                              <p className="text-xs font-semibold uppercase text-primary-600 dark:text-primary-400 truncate">
                                {vendor.vendor_name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                GST: {vendor.gst_number}
                              </p>
                            </div>

                            {/* Matrix attributes */}
                            <div className="space-y-2 text-sm">
                              {/* Bid price */}
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-1.5">
                                <span className="text-gray-600 dark:text-gray-400">Bid Price:</span>
                                <span className={`font-mono font-bold ${isLowestPrice ? 'text-success-600' : 'text-gray-900 dark:text-gray-100'}`}>
                                  ${quote.price.toLocaleString()}
                                  {isLowestPrice && (
                                    <span className="ml-1 text-[10px] bg-success-100 dark:bg-success-900/30 text-success-600 dark:text-success-400 px-1.5 py-0.5 rounded-full uppercase font-semibold">Lowest</span>
                                  )}
                                </span>
                              </div>

                              {/* Delivery */}
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-1.5">
                                <span className="text-gray-600 dark:text-gray-400">Delivery:</span>
                                <span className="font-semibold text-gray-900 dark:text-gray-100">
                                  {quote.delivery_days} days
                                  {isFastestDelivery && (
                                    <span className="ml-1 text-[10px] bg-secondary-100 dark:bg-secondary-900/30 text-secondary-600 dark:text-secondary-400 px-1.5 py-0.5 rounded-full uppercase font-semibold">Fastest</span>
                                  )}
                                </span>
                              </div>

                              {/* Rating */}
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-1.5">
                                <span className="text-gray-600 dark:text-gray-400">Vendor Rating:</span>
                                <span className="font-semibold flex items-center gap-1 text-gray-900 dark:text-gray-100">
                                  {vendor.rating || 0}/5★
                                  {isBestRating && (
                                    <span className="ml-1 text-[10px] bg-warning-100 dark:bg-warning-900/30 text-warning-600 dark:text-warning-400 px-1.5 py-0.5 rounded-full uppercase font-semibold">Best</span>
                                  )}
                                </span>
                              </div>

                              {/* Remarks */}
                              <div className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                                <span className="font-semibold">Supplier notes:</span> "{quote.notes}"
                              </div>
                            </div>
                          </div>

                          {/* Action panel for manager approval */}
                          {(currentUser.role === 'manager' || currentUser.role === 'admin') && (
                            <div className="flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600">
                              <button
                                type="button"
                                onClick={() => {
                                  setApprovingQuote(quote);
                                  setActionType('reject');
                                }}
                                className="flex-1 py-2 text-xs border border-danger-500 text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-lg font-semibold transition-colors cursor-pointer"
                              >
                                Reject
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setApprovingQuote(quote);
                                  setActionType('approve');
                                }}
                                className="flex-1 py-2 text-xs bg-primary-500 text-white hover:bg-primary-600 rounded-lg font-semibold transition-colors cursor-pointer"
                              >
                                Approve
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic text-center py-4">
                    No quotation bids submitted yet for this RFQ.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-8 text-center rounded-xl shadow-sm text-gray-500 dark:text-gray-400">
              <span className="material-symbols-outlined text-gray-400 text-5xl">description</span>
              <p className="font-semibold text-sm mt-3">Select an active RFQ from the checklist to compare submitted vendor quotations side-by-side.</p>
            </div>
          )}
        </div>
      </div>

      {/* Remarks Dialog Modal */}
      {approvingQuote && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                Log Quotation {actionType === 'approve' ? 'Approval' : 'Rejection'}
              </h3>
              <button onClick={() => setApprovingQuote(null)} className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleActionSubmit} className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                You are about to <span className="font-bold">{actionType}</span> the quotation from{' '}
                <span className="font-bold">{getVendorDetails(approvingQuote.vendor_id).vendor_name}</span> with amount{' '}
                <span className="font-bold">${approvingQuote.price.toLocaleString()}</span>.
              </p>

              <div>
                <label className="block text-xs font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  Manager Remarks *
                </label>
                <textarea
                  required
                  rows="3"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100 placeholder-gray-400"
                  placeholder="Enter remarks explaining the approval/rejection reasoning..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApprovingQuote(null)}
                  className="flex-1 py-2 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`flex-1 py-2 text-white rounded-lg text-sm font-semibold cursor-pointer ${
                    actionType === 'approve' ? 'bg-success-500 hover:bg-success-600' : 'bg-danger-500 hover:bg-danger-600'
                  }`}
                >
                  Confirm {actionType === 'approve' ? 'Approval' : 'Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
