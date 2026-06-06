import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function CreateRFQ({ setView }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  
  // Dynamic line items: { id, product_name, qty, unit }
  const [items, setItems] = useState([
    { id: 1, product_name: '', qty: 10, unit: 'pcs' }
  ]);
  
  // Vendors checkbox state
  const [vendorsList, setVendorsList] = useState([]);
  const [assignedVendors, setAssignedVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadVendors() {
      const { data, error } = await db.getVendors();
      if (!error) {
        // Only assignable to active vendors
        setVendorsList(data.filter(v => v.status === 'active'));
      }
      setLoading(false);
    }
    loadVendors();
  }, []);

  const handleAddItem = () => {
    const nextId = items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
    setItems([...items, { id: nextId, product_name: '', qty: 1, unit: 'pcs' }]);
  };

  const handleRemoveItem = (id) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const handleItemChange = (id, field, val) => {
    setItems(items.map(item => {
      if (item.id === id) {
        return { ...item, [field]: val };
      }
      return item;
    }));
  };

  const handleVendorToggle = (vendorId) => {
    if (assignedVendors.includes(vendorId)) {
      setAssignedVendors(assignedVendors.filter(id => id !== vendorId));
    } else {
      setAssignedVendors([...assignedVendors, vendorId]);
    }
  };

  const handleSubmit = async (e, rfqStatus) => {
    e.preventDefault();
    setSuccess('');

    if (!title || !deadline || items.some(item => !item.product_name)) {
      alert('Please fill out all fields and verify all product items are named.');
      return;
    }

    if (assignedVendors.length === 0 && rfqStatus === 'open') {
      alert('Please assign at least one vendor to this open RFQ.');
      return;
    }

    const payload = {
      title,
      description,
      quantity: items.reduce((acc, curr) => acc + Number(curr.qty || 0), 0),
      deadline,
      status: rfqStatus,
      assigned_vendors: assignedVendors,
      items: items.map(i => ({ id: i.id, product_name: i.product_name, qty: i.qty, unit: i.unit }))
    };

    const { error } = await db.createRFQ(payload);
    if (error) {
      alert('Error creating RFQ: ' + error);
    } else {
      setSuccess(`RFQ successfully saved as ${rfqStatus}! Redirecting to RFQs directory...`);
      setTimeout(() => {
        setView('rfqs');
      }, 1500);
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Create Requests for Quotations
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Open a new request for quotation to assign suppliers and capture vendor bids.
        </p>
      </div>

      {success && (
        <div className="p-3 bg-success-50 dark:bg-success-900/20 text-success-600 dark:text-success-400 border border-success-200 dark:border-success-800 rounded-lg text-sm flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          {success}
        </div>
      )}

      {/* Grid container */}
      <form onSubmit={(e) => handleSubmit(e, 'open')} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main form details (Col 8) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: Basic details */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2">
              RFQ Details
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">RFQ Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                placeholder="e.g. Office furniture procurement q2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                placeholder="Details about items, delivery conditions, and quality standards..."
              />
            </div>
          </div>

          {/* Section 2: Items Table */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-xl space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-2">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                Line Items
              </h3>
              <button
                type="button"
                onClick={handleAddItem}
                className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">add</span> Add Row
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                    <th className="py-2 pr-4">Product / Service Name</th>
                    <th className="py-2 pr-4 w-28">Quantity</th>
                    <th className="py-2 pr-4 w-24">Unit</th>
                    <th className="py-2 w-16 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={item.id} className="border-b border-gray-200 dark:border-gray-700">
                      <td className="py-2 pr-4">
                        <input
                          type="text"
                          required
                          value={item.product_name}
                          onChange={(e) => handleItemChange(item.id, 'product_name', e.target.value)}
                          className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-xs focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                          placeholder="e.g. Ergonomic Office Chairs"
                        />
                      </td>
                      <td className="py-2 pr-4">
                        <input
                          type="number"
                          required
                          min="1"
                          value={item.qty}
                          onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)}
                          className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-xs focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                        />
                      </td>
                      <td className="py-2 pr-4">
                        <input
                          type="text"
                          required
                          value={item.unit}
                          onChange={(e) => handleItemChange(item.id, 'unit', e.target.value)}
                          className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-xs focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                          placeholder="pcs, box, reams"
                        />
                      </td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={items.length <= 1}
                          className="text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-900/20 p-1.5 rounded transition-all cursor-pointer disabled:opacity-40"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Parameters (Col 4) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Submission and Deadline */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2">
              Parameters
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Bid Deadline *</label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>

          {/* Supplier assignment checklist */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2">
              Assign Vendors *
            </h3>

            <div className="max-h-48 overflow-y-auto space-y-2.5 pr-2">
              {loading ? (
                <p className="text-xs text-gray-500 dark:text-gray-400">Loading suppliers...</p>
              ) : vendorsList.length > 0 ? (
                vendorsList.map((vendor) => (
                  <label key={vendor.id} className="flex items-start gap-2.5 text-xs text-gray-900 dark:text-gray-100 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={assignedVendors.includes(vendor.id)}
                      onChange={() => handleVendorToggle(vendor.id)}
                      className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500 mt-0.5"
                    />
                    <div>
                      <p className="font-semibold">{vendor.vendor_name}</p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none mt-0.5">{vendor.category}</p>
                    </div>
                  </label>
                ))
              ) : (
                <p className="text-xs text-gray-500 dark:text-gray-400">No active vendors found to assign.</p>
              )}
            </div>
          </div>

          {/* Attachments panel */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-xl space-y-3 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2">
              Attachments
            </h3>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
              <span className="material-symbols-outlined text-gray-400 text-3xl">cloud_upload</span>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">Click or drag files to upload</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">PDF, DOC, XLS up to 10MB</p>
            </div>
          </div>

          {/* Publish / Action button options */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={(e) => handleSubmit(e, 'draft')}
              className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
            >
              Save Draft
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-all shadow cursor-pointer"
            >
              Send to Vendors
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
