import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function Invoices({ currentUser }) {
  const [invoices, setInvoices] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [rfqs, setRfqs] = useState([]);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadInvoices = async () => {
    setLoading(true);
    const { data: invData } = await db.getInvoices();
    const { data: poData } = await db.getPurchaseOrders();
    const { data: vendorsData } = await db.getVendors();
    const { data: quotesData } = await db.getQuotations();
    const { data: rfqsData } = await db.getRFQs();

    setPurchaseOrders(poData);
    setVendors(vendorsData);
    setQuotations(quotesData);
    setRfqs(rfqsData);

    // Role filtration
    let displayInvs = invData;
    if (currentUser.role === 'vendor') {
      const vendorObj = vendorsData.find(v => v.profile_id === currentUser.id);
      if (vendorObj) {
        // filter POs by vendor, and filter invoices by POs
        const poIds = poData.filter(po => po.vendor_id === vendorObj.id).map(po => po.id);
        displayInvs = invData.filter(inv => poIds.includes(inv.po_id));
      } else {
        displayInvs = [];
      }
    }
    setInvoices(displayInvs);
    setLoading(false);
  };

  useEffect(() => {
    loadInvoices();
  }, [currentUser]);

  const getPODetails = (poId) => {
    return purchaseOrders.find(po => po.id === poId) || {};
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

  const handleStatusUpdate = async (id, nextStatus) => {
    await db.updateInvoice(id, { status: nextStatus });
    loadInvoices();
    if (selectedInvoice && selectedInvoice.id === id) {
      setSelectedInvoice({ ...selectedInvoice, status: nextStatus });
    }
  };

  const handleSendEmail = (inv) => {
    const vendor = getVendorDetails(getPODetails(inv.po_id).vendor_id);
    alert(`Email simulation: Invoice PDF successfully dispatched to ${vendor.email || 'billing@supplier.com'}!`);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <span className="bg-success-50 dark:bg-success-900/20 text-success-600 dark:text-success-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Paid</span>;
      case 'sent':
        return <span className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Sent</span>;
      case 'draft':
        return <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">Draft</span>;
      default:
        return <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">{status}</span>;
    }
  };

  if (loading) return <p className="text-center p-8 text-gray-500 dark:text-gray-400">Loading Invoices ledger...</p>;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 capitalize">
          Procurement Billing Invoices
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Verify and approve invoice billings. Tracks tax breakdowns (GST 18%) and processing status.
        </p>
      </div>

      {/* Invoice list table */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <th className="px-4 py-3">Invoice Number</th>
                <th className="px-4 py-3">PO Reference</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Tax (GST 18%)</th>
                <th className="px-4 py-3">Total Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-900 dark:text-gray-100">
              {invoices.length > 0 ? (
                invoices.map(inv => {
                  const po = getPODetails(inv.po_id);
                  const vendor = getVendorDetails(po.vendor_id);

                  return (
                    <tr key={inv.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="px-4 py-3 font-bold text-primary-600 dark:text-primary-400">{inv.invoice_number}</td>
                      <td className="px-4 py-3 font-mono">{po.po_number}</td>
                      <td className="px-4 py-3 font-semibold">{vendor.vendor_name || 'Supplier'}</td>
                      <td className="px-4 py-3 font-mono text-gray-500 dark:text-gray-400">${inv.tax_amount.toLocaleString()}</td>
                      <td className="px-4 py-3 font-mono font-bold">${inv.total_amount.toLocaleString()}</td>
                      <td className="px-4 py-3">{getStatusBadge(inv.status)}</td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="text-xs bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-2.5 py-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                        >
                          Invoice Details
                        </button>
                        <button
                          onClick={() => handleSendEmail(inv)}
                          className="text-xs p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors inline-flex items-center text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 cursor-pointer"
                          title="Email Invoice"
                        >
                          <span className="material-symbols-outlined text-base">mail</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No billing invoices recorded. Invoices are generated from approved Purchase Orders.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice details/PDF modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="flex justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-2">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-600">receipt</span>
                Billing Invoice Preview
              </h3>
              <div className="flex gap-2">
                {currentUser.role !== 'vendor' && selectedInvoice.status !== 'paid' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedInvoice.id, 'paid')}
                    className="px-3 py-1 bg-success-500 text-white text-xs font-semibold rounded-lg hover:bg-success-600 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">check_circle</span> Process Payment
                  </button>
                )}
                {currentUser.role !== 'vendor' && selectedInvoice.status === 'draft' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedInvoice.id, 'sent')}
                    className="px-3 py-1 bg-primary-500 text-white text-xs font-semibold rounded-lg hover:bg-primary-600 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">send</span> Send Invoice
                  </button>
                )}
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">print</span> Print
                </button>
                <button
                  onClick={() => setSelectedInvoice(null)}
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
                  <h3 className="text-lg font-bold uppercase text-gray-500 dark:text-gray-400">Tax Invoice</h3>
                  <p className="text-xs font-mono font-bold mt-1 text-primary-600 dark:text-primary-400">{selectedInvoice.invoice_number}</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">Date: {new Date(selectedInvoice.created_at).toLocaleDateString()}</p>
                  <div className="mt-2">{getStatusBadge(selectedInvoice.status)}</div>
                </div>
              </div>

              {/* Addresses */}
              <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-200 dark:border-gray-700 py-4 text-xs">
                <div>
                  <h4 className="font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">Bill To / Client</h4>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">VendorBridge Procurement Dept</p>
                  <p className="text-gray-500 dark:text-gray-400">101 Capital Plaza, Noida, UP</p>
                  <p className="text-gray-500 dark:text-gray-400">Contact: procurement@vendorbridge.com</p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">Supplier / Bill From</h4>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{getVendorDetails(getPODetails(selectedInvoice.po_id).vendor_id).vendor_name}</p>
                  <p className="text-gray-500 dark:text-gray-400">{getVendorDetails(getPODetails(selectedInvoice.po_id).vendor_id).address}</p>
                  <p className="text-gray-500 dark:text-gray-400">GST: {getVendorDetails(getPODetails(selectedInvoice.po_id).vendor_id).gst_number}</p>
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
                    {getQuotationDetails(getPODetails(selectedInvoice.po_id).quotation_id).items?.map((item, idx) => {
                      const originalItem = getRfqDetails(getPODetails(selectedInvoice.po_id).quotation_id).items?.find(i => i.id === item.rfq_item_id) || {};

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

              {/* Tax Breakdowns */}
              <div className="flex justify-end text-xs pt-2">
                <div className="w-64 text-right space-y-1.5 font-semibold">
                  <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                    <span className="text-gray-500 dark:text-gray-400">Subtotal:</span>
                    <span className="font-mono text-gray-900 dark:text-gray-100">${getPODetails(selectedInvoice.po_id).total_amount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                    <span className="text-gray-500 dark:text-gray-400">Tax GST 18%:</span>
                    <span className="font-mono text-danger-600 dark:text-danger-400">${selectedInvoice.tax_amount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-success-600 dark:text-success-400">
                    <span className="text-gray-900 dark:text-gray-100">Grand Total:</span>
                    <span className="font-mono text-gray-900 dark:text-gray-100">${selectedInvoice.total_amount?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Footnotes */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 text-[10px] text-gray-500 dark:text-gray-400 leading-relaxed text-center italic">
                Thank you for your business. For billing queries, contact billing@vendorbridge.com.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
