import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function Vendors({ currentUser }) {
  const [vendors, setVendors] = useState([]);
  const [filteredVendors, setFilteredVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  // Add Vendor Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newVendorName, setNewVendorName] = useState('');
  const [newCategory, setNewCategory] = useState('Office Supplies');
  const [newGstNumber, setNewGstNumber] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [error, setError] = useState('');

  const loadVendors = async () => {
    setLoading(true);
    const { data, error } = await db.getVendors();
    if (!error) {
      setVendors(data);
      setFilteredVendors(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadVendors();
  }, []);

  useEffect(() => {
    let result = vendors;
    
    // Keyword Search
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(v => 
        v.vendor_name.toLowerCase().includes(q) ||
        v.gst_number.toLowerCase().includes(q) ||
        v.contact_person.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q)
      );
    }

    // Category Filter
    if (categoryFilter !== 'All') {
      result = result.filter(v => v.category === categoryFilter);
    }

    setFilteredVendors(result);
  }, [searchQuery, categoryFilter, vendors]);

  const handleAddVendor = async (e) => {
    e.preventDefault();
    setError('');

    if (!newVendorName || !newGstNumber || !newContact || !newEmail) {
      setError('Please fill in all required fields.');
      return;
    }

    const payload = {
      vendor_name: newVendorName,
      category: newCategory,
      gst_number: newGstNumber,
      contact_person: newContact,
      email: newEmail,
      phone: newPhone,
      address: newAddress,
      status: 'active',
      rating: 0
    };

    const { error: insertError } = await db.addVendor(payload);
    if (insertError) {
      setError(insertError);
    } else {
      // Clear forms and reload
      setNewVendorName('');
      setNewGstNumber('');
      setNewContact('');
      setNewEmail('');
      setNewPhone('');
      setNewAddress('');
      setIsModalOpen(false);
      loadVendors();
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'blocked' : 'active';
    await db.updateVendor(id, { status: nextStatus });
    loadVendors();
  };

  const renderStars = (rating) => {
    const num = Math.round(Number(rating || 0));
    if (num === 0) return <span className="text-xs text-gray-500 dark:text-gray-400 italic">Unrated</span>;
    
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span 
          key={i} 
          className={`material-symbols-outlined text-[15px] ${i <= num ? 'text-yellow-500' : 'text-gray-300'}`}
        >
          star
        </span>
      );
    }
    return <div className="flex items-center">{stars}</div>;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-50 dark:bg-success-900/20 text-success-600 dark:text-success-400 text-xs font-semibold">Active</span>;
      case 'pending':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-warning-50 dark:bg-warning-900/20 text-warning-600 dark:text-warning-400 text-xs font-semibold">Pending</span>;
      case 'blocked':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400 text-xs font-semibold">Blocked</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs font-semibold">{status}</span>;
    }
  };

  const uniqueCategories = ['All', 'Logistics & Freight', 'IT Infrastructure', 'Office Supplies', 'Furniture', 'Stationery'];

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Vendor Directory
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Manage, evaluate, and configure your enterprise supplier partners.
          </p>
        </div>

        {currentUser.role !== 'vendor' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-primary-500 text-white hover:bg-primary-600 transition-all rounded-lg text-sm font-medium flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            Add Vendor
          </button>
        )}
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
        {/* Keyword Search */}
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
            search
          </span>
          <input
            type="text"
            placeholder="Search by name, GST, representative..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          />
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 flex-wrap w-full md:w-auto">
          {uniqueCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-primary-500 text-white border-primary-500'
                  : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Vendor List Table */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <th className="px-4 py-3">Vendor Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">GST / ID</th>
                <th className="px-4 py-3">Contact Person</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-900 dark:text-gray-100">
              {filteredVendors.length > 0 ? (
                filteredVendors.map(vendor => (
                  <tr key={vendor.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors cursor-pointer">{vendor.vendor_name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{vendor.address}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-xs">
                        {vendor.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">{vendor.gst_number}</td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-semibold">{vendor.contact_person}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{vendor.email}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(vendor.status)}</td>
                    <td className="px-4 py-3">{renderStars(vendor.rating)}</td>
                    <td className="px-4 py-3 text-right">
                      {currentUser.role !== 'vendor' && (
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => toggleStatus(vendor.id, vendor.status)}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded cursor-pointer transition-colors ${
                              vendor.status === 'active'
                                ? 'bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400 hover:bg-danger-100 dark:hover:bg-danger-900/30'
                                : 'bg-success-50 dark:bg-success-900/20 text-success-600 dark:text-success-400 hover:bg-success-100 dark:hover:bg-success-900/30'
                            }`}
                          >
                            {vendor.status === 'active' ? 'Block' : 'Unblock'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No suppliers match the filter query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Vendor Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-600">person_add</span>
                Add New Vendor
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400 border border-danger-200 dark:border-danger-800 text-xs rounded-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">error</span>
                {error}
              </div>
            )}

            <form onSubmit={handleAddVendor} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Vendor Name */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Company / Vendor Name *</label>
                  <input
                    type="text"
                    required
                    value={newVendorName}
                    onChange={(e) => setNewVendorName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100 placeholder-gray-400"
                    placeholder="Acme Hardware"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Business Category *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                  >
                    <option value="Logistics & Freight">Logistics & Freight</option>
                    <option value="IT Infrastructure">IT Infrastructure</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Stationery">Stationery</option>
                  </select>
                </div>

                {/* GST Number */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">GST Identification Number *</label>
                  <input
                    type="text"
                    required
                    value={newGstNumber}
                    onChange={(e) => setNewGstNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                    placeholder="GST-XXXXXX-IN"
                  />
                </div>

                {/* Contact Person */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Contact Representative *</label>
                  <input
                    type="text"
                    required
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                    placeholder="John Rep"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                    placeholder="sales@company.com"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                    placeholder="Phone"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Registered Address</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-gray-100"
                  placeholder="Street name, City"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-all"
                >
                  Register Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
