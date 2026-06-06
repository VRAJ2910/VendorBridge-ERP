import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function SubmitQuotation({ currentUser }) {
  const [rfqs, setRfqs] = useState([]);
  const [selectedRfq, setSelectedRfq] = useState(null);
  const [vendor, setVendor] = useState(null);
  
  // Form fields
  const [itemsPrices, setItemsPrices] = useState({}); // mapping item_id to { unit_price, total_price }
  const [deliveryDays, setDeliveryDays] = useState(10);
  const [notes, setNotes] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const { data: vendors } = await db.getVendors();
        // Find vendor details matching current vendor profile
        const vendorObj = vendors.find(v => v.profile_id === currentUser.id);
        if (!vendorObj) {
          setError('Supplier profile not found. Please contact administration.');
          setLoading(false);
          return;
        }
        setVendor(vendorObj);

        // Fetch RFQs assigned to this vendor
        const { data: allRfqs } = await db.getRFQs();
        const assigned = allRfqs.filter(r => 
          r.status === 'open' && r.assigned_vendors && r.assigned_vendors.includes(vendorObj.id)
        );
        setRfqs(assigned);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentUser]);

  const handleSelectRfq = (rfq) => {
    setSelectedRfq(rfq);
    // Initialize prices structure
    const initialPrices = {};
    rfq.items.forEach(item => {
      initialPrices[item.id] = {
        unit_price: 0,
        total_price: 0
      };
    });
    setItemsPrices(initialPrices);
    setSuccess('');
    setError('');
  };

  const handlePriceChange = (itemId, qty, unitPriceVal) => {
    const unitPrice = Math.max(0, Number(unitPriceVal || 0));
    const totalPrice = unitPrice * qty;
    setItemsPrices({
      ...itemsPrices,
      [itemId]: { unit_price: unitPrice, total_price: totalPrice }
    });
  };

  // Grand Total calculation
  const getGrandTotal = () => {
    return Object.values(itemsPrices).reduce((sum, item) => sum + item.total_price, 0);
  };

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const grandTotal = getGrandTotal();
    if (grandTotal <= 0) {
      setError('Please input valid pricing for the line items.');
      return;
    }

    const quotationPayload = {
      rfq_id: selectedRfq.id,
      vendor_id: vendor.id,
      price: grandTotal,
      delivery_days: Number(deliveryDays),
      notes: notes,
      status: 'submitted',
      items: selectedRfq.items.map(item => ({
        rfq_item_id: item.id,
        unit_price: itemsPrices[item.id]?.unit_price || 0,
        total_price: itemsPrices[item.id]?.total_price || 0
      }))
    };

    try {
      const { error: quoteError } = await db.submitQuotation(quotationPayload);
      if (quoteError) {
        setError(quoteError);
      } else {
        setSuccess('Quotation bid submitted successfully!');
        // Reset state
        setSelectedRfq(null);
        setItemsPrices({});
        setDeliveryDays(10);
        setNotes('');
      }
    } catch (err) {
      setError('An error occurred during submission.');
    }
  };

  if (loading) return <p className="text-center p-8 text-on-surface-variant">Loading supplier workspace...</p>;

  if (error && !vendor) return <div className="p-4 bg-error-container text-on-error-container border border-error/20 rounded-lg">{error}</div>;

  return (
    <div className="max-w-[1000px] mx-auto flex flex-col gap-gutter">
      <div>
        <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface font-semibold capitalize">
          Supplier Quotation workspace
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant dark:text-surface-variant mt-1">
          Select assigned requests for quotations (RFQs) and submit pricing/delivery terms.
        </p>
      </div>

      {success && (
        <div className="p-3 bg-[#dcfce7] text-[#166534] border border-[#166534]/20 rounded-lg text-sm flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          {success}
        </div>
      )}

      {error && (
        <div className="p-3 bg-error-container text-on-error-container border border-error/20 rounded-lg text-sm flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">error</span>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* RFQ Select panel (Col 4) */}
        <div className="lg:col-span-4 bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-card-padding rounded-xl shadow-sm h-fit">
          <h3 className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface font-semibold border-b border-outline-variant dark:border-outline/40 pb-2 mb-4">
            Assigned RFQs
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {rfqs.length > 0 ? (
              rfqs.map(rfq => (
                <button
                  key={rfq.id}
                  onClick={() => handleSelectRfq(rfq)}
                  className={`w-full text-left p-3 rounded-lg border text-xs leading-normal transition-all cursor-pointer ${
                    selectedRfq?.id === rfq.id
                      ? 'border-primary bg-primary-container/10 font-bold'
                      : 'border-outline-variant hover:bg-surface-container-low'
                  }`}
                >
                  <p className="font-semibold text-on-surface dark:text-inverse-on-surface capitalize truncate">{rfq.title}</p>
                  <p className="text-[10px] text-on-surface-variant dark:text-surface-variant mt-1">Deadline: {rfq.deadline}</p>
                </button>
              ))
            ) : (
              <p className="text-xs text-on-surface-variant">No pending RFQ requests assigned to you.</p>
            )}
          </div>
        </div>

        {/* Form Entry Panel (Col 8) */}
        <div className="lg:col-span-8">
          {selectedRfq ? (
            <form onSubmit={handleSubmitQuote} className="space-y-6">
              {/* Product list */}
              <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-card-padding rounded-xl shadow-sm space-y-4">
                <div>
                  <span className="text-[10px] uppercase font-bold bg-[#E2DFFF] text-[#0f0069] px-2 py-0.5 rounded-sm">
                    RFQ Reference: {selectedRfq.id.substring(0, 8)}
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface font-bold capitalize mt-2">
                    {selectedRfq.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant dark:text-surface-variant mt-1 leading-relaxed">
                    {selectedRfq.description}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant font-label-md text-xs text-on-surface-variant dark:text-surface-variant uppercase">
                        <th className="py-2 pr-4">Product Name</th>
                        <th className="py-2 pr-4 w-20 text-center">Req Qty</th>
                        <th className="py-2 pr-4 w-28">Unit Price ($)</th>
                        <th className="py-2 w-28 text-right">Total ($)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedRfq.items.map(item => (
                        <tr key={item.id} className="border-b border-outline-variant/40">
                          <td className="py-3 pr-4 font-semibold text-xs text-on-surface dark:text-inverse-on-surface">{item.product_name}</td>
                          <td className="py-3 pr-4 text-center text-xs">{item.qty} {item.unit}</td>
                          <td className="py-3 pr-4">
                            <input
                              type="number"
                              required
                              min="0"
                              step="0.01"
                              placeholder="0.00"
                              value={itemsPrices[item.id]?.unit_price || ''}
                              onChange={(e) => handlePriceChange(item.id, item.qty, e.target.value)}
                              className="w-full px-2 py-1 border border-outline-variant dark:border-outline rounded bg-surface text-xs focus:outline-none focus:border-primary text-on-surface dark:text-inverse-on-surface"
                            />
                          </td>
                          <td className="py-3 text-right font-mono text-xs font-semibold">
                            ${(itemsPrices[item.id]?.total_price || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Subtotals & Grand total */}
                <div className="flex justify-end border-t border-outline-variant pt-3 text-sm">
                  <div className="w-64 text-right space-y-1.5 font-semibold">
                    <div className="flex justify-between text-xs text-on-surface-variant dark:text-surface-variant">
                      <span>Subtotal:</span>
                      <span className="font-mono">${getGrandTotal().toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs text-on-surface-variant dark:text-surface-variant">
                      <span>GST (0% for RFQ bid):</span>
                      <span className="font-mono">$0</span>
                    </div>
                    <div className="flex justify-between border-t border-outline-variant pt-1 text-base text-primary dark:text-inverse-primary font-bold">
                      <span>Bid Grand Total:</span>
                      <span className="font-mono">${getGrandTotal().toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery and Notes */}
              <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-card-padding rounded-xl shadow-sm space-y-4">
                <h3 className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface font-semibold border-b border-outline-variant dark:border-outline/40 pb-2">
                  Delivery & Terms
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-on-surface dark:text-inverse-on-surface mb-1">Expected Delivery (Days) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={deliveryDays}
                      onChange={(e) => setDeliveryDays(e.target.value)}
                      className="w-full px-3 py-2 border border-outline-variant dark:border-outline rounded-lg bg-surface text-sm focus:outline-none focus:border-primary text-on-surface dark:text-inverse-on-surface"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface dark:text-inverse-on-surface mb-1">Supplier Remarks / Notes</label>
                  <textarea
                    rows="3"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-outline-variant dark:border-outline rounded-lg bg-surface text-sm focus:outline-none focus:border-primary text-on-surface dark:text-inverse-on-surface"
                    placeholder="Enter special shipping conditions, warranties, payment terms..."
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRfq(null)}
                  className="px-4 py-2 border border-outline-variant text-on-surface dark:text-inverse-on-surface rounded-lg font-label-md text-label-md hover:bg-surface-container cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md hover:bg-primary transition-all cursor-pointer shadow"
                >
                  Submit Quotation Bid
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-8 text-center rounded-xl shadow-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-outline text-5xl">fact_check</span>
              <p className="font-semibold text-sm mt-3">Select an assigned RFQ from the checklist to start editing your quotation bid.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
