import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function ApprovalWorkflow() {
  const [approvals, setApprovals] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const { data: appData } = await db.getApprovals();
      const { data: quotesData } = await db.getQuotations();
      const { data: vendorsData } = await db.getVendors();
      const { data: rfqsData } = await db.getRFQs();

      setApprovals(appData);
      setQuotations(quotesData);
      setVendors(vendorsData);
      setRfqs(rfqsData);
      setLoading(false);
    }
    loadData();
  }, []);

  const getQuotationDetails = (quoteId) => {
    return quotations.find(q => q.id === quoteId) || {};
  };

  const getVendorName = (vendorId) => {
    const v = vendors.find(item => item.id === vendorId);
    return v ? v.vendor_name : 'Unknown Supplier';
  };

  const getRfqTitle = (rfqId) => {
    const r = rfqs.find(item => item.id === rfqId);
    return r ? r.title : 'RFQ Request';
  };

  if (loading) return <p className="text-center p-8">Loading approval workflows...</p>;

  return (
    <div className="max-w-[1000px] mx-auto flex flex-col gap-gutter">
      <div>
        <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface font-semibold capitalize">
          Approval Workflows &amp; Timeline Audit
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant dark:text-surface-variant mt-1">
          Monitor the lifecycle workflow stages and approval comments logged by finance approvers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Visual Lifecycle Steps (Col 4) */}
        <div className="lg:col-span-4 bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-card-padding rounded-xl shadow-sm h-fit">
          <h3 className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface font-semibold border-b border-outline-variant dark:border-outline/40 pb-2 mb-4">
            Workflow Stages
          </h3>
          <div className="space-y-6 relative pl-2">
            <div className="absolute left-[23px] top-4 bottom-4 w-px bg-outline-variant/60"></div>
            
            {/* Step 1 */}
            <div className="flex gap-4 items-start relative z-10 text-xs">
              <div className="w-8 h-8 rounded-full bg-[#E2DFFF] text-[#0f0069] flex items-center justify-center font-bold">1</div>
              <div>
                <p className="font-semibold text-on-surface dark:text-inverse-on-surface">RFQ Draft &amp; Assignment</p>
                <p className="text-on-surface-variant dark:text-surface-variant mt-0.5">Procurement creates RFQ and assigns active suppliers</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-4 items-start relative z-10 text-xs">
              <div className="w-8 h-8 rounded-full bg-[#E2DFFF] text-[#0f0069] flex items-center justify-center font-bold">2</div>
              <div>
                <p className="font-semibold text-on-surface dark:text-inverse-on-surface">Vendor Bids Submission</p>
                <p className="text-on-surface-variant dark:text-surface-variant mt-0.5">Assigned vendors fill unit prices and submit quotations</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex gap-4 items-start relative z-10 text-xs">
              <div className="w-8 h-8 rounded-full bg-[#E2DFFF] text-[#0f0069] flex items-center justify-center font-bold">3</div>
              <div>
                <p className="font-semibold text-on-surface dark:text-inverse-on-surface">Manager Review &amp; Remarks</p>
                <p className="text-on-surface-variant dark:text-surface-variant mt-0.5">Managers check side-by-side matrices and sign-off decisions</p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex gap-4 items-start relative z-10 text-xs">
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold">4</div>
              <div>
                <p className="font-semibold text-on-surface dark:text-inverse-on-surface">PO &amp; Invoice Generation</p>
                <p className="text-on-surface-variant dark:text-surface-variant mt-0.5">Approved quote generates Purchase Order and billing Invoices</p>
              </div>
            </div>
          </div>
        </div>

        {/* Audit timeline details (Col 8) */}
        <div className="lg:col-span-8 bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-card-padding rounded-xl shadow-sm">
          <h3 className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface font-semibold mb-4 border-b border-outline-variant dark:border-outline/40 pb-2">
            Log of Manager Decisions
          </h3>

          <div className="space-y-4">
            {approvals.length > 0 ? (
              approvals.map((app) => {
                const quote = getQuotationDetails(app.quotation_id);
                const isApproved = app.status === 'approved';

                return (
                  <div 
                    key={app.id} 
                    className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between gap-4 text-xs ${
                      isApproved 
                        ? 'border-[#22c55e]/30 bg-[#22c55e]/5' 
                        : 'border-error/20 bg-error/5'
                    }`}
                  >
                    <div className="space-y-1">
                      <p className="font-semibold text-on-surface dark:text-inverse-on-surface">
                        RFQ: <span className="capitalize">{getRfqTitle(quote.rfq_id)}</span>
                      </p>
                      <p className="text-on-surface-variant dark:text-surface-variant">
                        Supplier: <span className="font-semibold">{getVendorName(quote.vendor_id)}</span> | Bid Amount: <span className="font-semibold font-mono">${quote.price?.toLocaleString()}</span>
                      </p>
                      <p className="text-on-surface dark:text-inverse-on-surface mt-2 italic bg-surface dark:bg-surface-container p-2.5 rounded border border-outline-variant/35">
                        <span className="font-semibold not-italic text-on-surface-variant">Approver Remarks:</span> "{app.remarks}"
                      </p>
                    </div>

                    <div className="md:text-right shrink-0 flex flex-col justify-between items-start md:items-end">
                      <span className={`px-2 py-0.5 rounded-sm font-label-md font-bold uppercase text-[10px] ${
                        isApproved ? 'bg-[#dcfce7] text-[#166534]' : 'bg-error-container text-on-error-container'
                      }`}>
                        {app.status}
                      </span>
                      <p className="text-[10px] text-on-surface-variant dark:text-surface-variant mt-2">
                        {new Date(app.approved_date).toLocaleDateString()} at{' '}
                        {new Date(app.approved_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-on-surface-variant italic">
                No formal approval actions have been recorded yet. Bids are evaluated in the Quotations Comparison screen.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
