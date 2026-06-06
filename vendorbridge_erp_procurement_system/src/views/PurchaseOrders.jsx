import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function PurchaseOrders({ currentUser, setView }) {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [rfqs, setRfqs] = useState([]);
  
  const [selectedPO, setSelectedPO] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const { data: poData } = await db.getPurchaseOrders();
    const { data: invData } = await db.getInvoices();
    const { data: quotesData } = await db.getQuotations();
    const { data: vendorsData } = await db.getVendors();
    const { data: rfqsData } = await db.getRFQs();

    setQuotations(quotesData);
    setVendors(vendorsData);
    setRfqs(rfqsData);
    setInvoices(invData);

    // Filter POs depending on role
    let displayPOs = poData;
    if (currentUser.role === 'vendor') {
      const vendorObj = vendorsData.find(v => v.profile_id === currentUser.id);
      if (vendorObj) {
        displayPOs = poData.filter(po => po.vendor_id === vendorObj.id);
      } else {
        displayPOs = [];
      }
    }
    setPurchaseOrders(displayPOs);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const getVendorName = (vendorId) => {
    return vendors.find(v => v.id === vendorId)?.vendor_name || 'Acme Supplier';
  };

  const getVendorDetails = (vendorId) => {
    return vendors.find(v => v.id === vendorId) || {};
  };

  const getRfqDetails = (quoteId) => {
    const q = quotations.find(item => item.id === quoteId) || {};
    return rfqs.find(r => r.id === q.rfq_id) || {};
  };

  const getQuotationDetails = (quoteId) => {
    return quotations.find(q => q.id === quoteId) || {};
  };

  const getPOInvoice = (poId) => {
    return invoices.find(inv => inv.po_id === poId);
  };

  const handleGenerateInvoice = async (po) => {
    const totalAmount = po.total_amount;
    const taxAmount = Number((totalAmount * 0.18).toFixed(2)); // GST 18%
    const grandTotal = Number((totalAmount + taxAmount).toFixed(2));

    const invoicePayload = {
      invoice_number: 'INV-2026-' + Math.floor(1000 + Math.random() * 9000),
      po_id: po.id,
      tax_amount: taxAmount,
      total_amount: grandTotal,
      status: 'draft'
    };

    const { error } = await db.createInvoice(invoicePayload);
    if (error) {
      alert('Error generating invoice: ' + error);
    } else {
      alert('Invoice created successfully! Routing to Invoices view...');
      setView('invoices');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="bg-success-50 dark:bg-success-900/20 text-success-600 dark:text-success-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Completed</span>;
      case 'pending':
        return <span className="bg-warning-50 dark:bg-warning-900/20 text-warning-600 dark:text-warning-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Pending</span>;
      case 'sent':
        return <span className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Sent</span>;
      default:
        return <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">{status}</span>;
    }
  };

  if (loading) return <p className="text-center p-8 text-gray-500 dark:text-gray-400">Loading Purchase Orders registry...</p>;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 capitalize">
          Purchase Orders Directory
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Track official contracts dispatched to supplier partners and initiate billing invoices.
        </p>
      </div>

      {/* PO registry table */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <th className="px-4 py-3">PO Number</th>
                <th className="px-4 py-3">Vendor Supplier</th>
                <th className="px-4 py-3">Linked RFQ</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-900 dark:text-gray-100">
              {purchaseOrders.length > 0 ? (
                purchaseOrders.map(po => {
                  const rfq = getRfqDetails(po.quotation_id);
                  const invoice = getPOInvoice(po.id);

                  return (
                    <tr key={po.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="px-4 py-3 font-bold text-primary-600 dark:text-primary-400">{po.po_number}</td>
                      <td className="px-4 py-3">{getVendorName(po.vendor_id)}</td>
                      <td className="px-4 py-3 capitalize">{rfq.title || 'General Purchase'}</td>
                      <td className="px-4 py-3 font-mono font-bold">${po.total_amount.toLocaleString()}</td>
                      <td className="px-4 py-3">{getStatusBadge(po.status)}</td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        <button
                          onClick={() => setSelectedPO(po)}
                          className="text-xs bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-2.5 py-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                        >
                          View PDF
                        </button>
                        {currentUser.role !== 'vendor' && !invoice && (
                          <button
                            onClick={() => handleGenerateInvoice(po)}
                            className="text-xs bg-primary-500 text-white font-semibold px-2.5 py-1 rounded-lg hover:bg-primary-600 cursor-pointer transition-all"
                          >
                            Bill Invoice
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No purchase orders recorded yet. Approved quotations trigger PO initialization automatically.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PO View PDF Modal */}
      {selectedPO && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Header controls */}
            <div className="flex justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-2">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-600">description</span>
                PO Document Preview
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">print</span> Print
                </button>
                <button
                  onClick={() => setSelectedPO(null)}
                  className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>

            {/* Document sheet */}
            <div className="border border-gray-200 dark:border-gray-600 p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg space-y-6">
              {/* Top metadata */}
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="material-symbols-outlined text-primary-600 text-xl">hub</span>
                    <h2 className="text-lg font-bold text-primary-600 dark:text-primary-400">VendorBridge ERP</h2>
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400">101 Capital Plaza, Sector 62, Noida, UP</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400">GST: 09AAAFV9823R1ZO</p>
                </div>
                <div className="text-right">
                  <h3 className="text-lg font-bold uppercase text-gray-500 dark:text-gray-400">Purchase Order</h3>
                  <p className="text-xs font-mono font-bold mt-1 text-primary-600 dark:text-primary-400">{selectedPO.po_number}</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">Date: {new Date(selectedPO.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Vendor & Client details */}
              <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-200 dark:border-gray-700 py-4 text-xs">
                <div>
                  <h4 className="font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">Client / Deliver To</h4>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">VendorBridge Procurement Dept</p>
                  <p className="text-gray-500 dark:text-gray-400">101 Capital Plaza, Noida, UP</p>
                  <p className="text-gray-500 dark:text-gray-400">Contact: procurement@vendorbridge.com</p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">Vendor / Supplier Partner</h4>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{getVendorDetails(selectedPO.vendor_id).vendor_name}</p>
                  <p className="text-gray-500 dark:text-gray-400">{getVendorDetails(selectedPO.vendor_id).address}</p>
                  <p className="text-gray-500 dark:text-gray-400">GST: {getVendorDetails(selectedPO.vendor_id).gst_number}</p>
                </div>
              </div>

              {/* Items listing table */}
              <div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 font-bold text-gray-500 dark:text-gray-400 uppercase">
                      <th className="py-2 px-3">Product Name</th>
                      <th className="py-2 px-3 text-center w-24">Quantity</th>
                      <th className="py-2 px-3 text-right w-32">Unit Price ($)</th>
                      <th className="py-2 px-3 text-right w-32">Total ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getQuotationDetails(selectedPO.quotation_id).items?.map((item, idx) => {
                      const originalItem = getRfqDetails(selectedPO.quotation_id).items?.find(i => i.id === item.rfq_item_id) || {};

                      return (
                        <tr key={idx} className="border-b border-gray-200 dark:border-gray-700">
                          <td className="py-2.5 px-3 font-semibold text-gray-900 dark:text-gray-100">{originalItem.product_name || 'Line Item'}</td>
                          <td className="py-2.5 px-3 text-center text-gray-900 dark:text-gray-100">{originalItem.qty || 1} {originalItem.unit}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-gray-900 dark:text-gray-100">${item.unit_price?.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-gray-900 dark:text-gray-100">${item.total_price?.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end text-xs pt-2">
                <div className="w-64 text-right space-y-1.5 font-semibold">
                  <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                    <span className="text-gray-500 dark:text-gray-400">PO Subtotal:</span>
                    <span className="font-mono text-gray-900 dark:text-gray-100">${selectedPO.total_amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                    <span className="text-gray-500 dark:text-gray-400">Freight / Courier:</span>
                    <span className="font-mono text-gray-900 dark:text-gray-100">$0.00</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-primary-600 dark:text-primary-400">
                    <span className="text-gray-900 dark:text-gray-100">PO Grand Total:</span>
                    <span className="font-mono text-gray-900 dark:text-gray-100">${selectedPO.total_amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Terms sign-off */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 text-[10px] text-gray-500 dark:text-gray-400 leading-relaxed">
                <p className="font-bold uppercase mb-1">Standard PO Terms:</p>
                <p>1. Delivery must be completed within the agreed timeline. Late shipments carry a penalty of 1% per week.</p>
                <p>2. Payment will be settled against generated bills/invoices within 30 days of item clearance.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
