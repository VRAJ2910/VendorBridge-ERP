import React, { useState } from 'react';
import { db } from '../services/db';

export default function Registration({ onRegisterSuccess, setView }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('vendor');
  const [country, setCountry] = useState('IN');
  const [additionalInfo, setAdditionalInfo] = useState('');

  // Vendor specific fields (if role is vendor)
  const [vendorName, setVendorName] = useState('');
  const [category, setCategory] = useState('Office Supplies');
  const [gstNumber, setGstNumber] = useState('');
  const [address, setAddress] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!username || !password || !fullName || !email) {
      setError('Please fill in all required fields (Username, Password, Name, Email).');
      setLoading(false);
      return;
    }

    const profileData = {
      fullName,
      email,
      phone,
      role,
      country,
      additionalInfo,
      // Vendor attributes
      vendorName: role === 'vendor' ? (vendorName || fullName + ' Corp') : null,
      category: role === 'vendor' ? category : null,
      gstNumber: role === 'vendor' ? gstNumber : null,
      address: role === 'vendor' ? address : null
    };

    try {
      const { user, error: regError } = await db.signup(username.trim(), password, profileData);
      if (regError) {
        setError(regError);
      } else {
        setSuccess('Account registered successfully! Redirecting...');
        setTimeout(() => {
          onRegisterSuccess(user);
        }, 1500);
      }
    } catch (err) {
      setError('An unexpected error occurred during signup.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-950 p-4">
      {/* Subtle background gradient */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary-900/5 blur-3xl" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-secondary-900/5 blur-3xl" />
      </div>

      {/* Main card */}
      <div className="relative z-10 w-full max-w-5xl flex rounded-2xl overflow-hidden shadow-2xl bg-white dark:bg-gray-800">
        {/* LEFT: Illustration Panel */}
        <section className="hidden md:block w-[400px] bg-gray-900 p-12 flex flex-col justify-between">
          {/* Header text */}
          <div>
            <div className="inline-flex items-center gap-2 bg-success-500/20 border border-success-500/30 rounded-full px-3 py-1 mb-5">
              <div className="w-1.5 h-1.5 rounded-full bg-success-400 animate-pulse" />
              <span className="text-xs text-gray-200 font-medium">Open for Registration</span>
            </div>
            <h2 className="text-3xl font-bold text-white leading-tight mb-3">
              Join the<br />
              <span className="bg-gradient-to-r from-primary-400 to-success-400 bg-clip-text text-transparent">
                Supply Chain
              </span>
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed max-w-[280px]">
              Register as a vendor or team member to access the procurement platform.
            </p>
          </div>

          {/* Feature cards */}
          <div className="flex flex-col gap-3 my-7">
            {[
              { icon: 'verified_user', label: 'Secure Platform', desc: 'Enterprise-grade security', color: 'text-primary-400', bg: 'bg-primary-500/15', border: 'border-primary-500/20' },
              { icon: 'speed', label: 'Fast Onboarding', desc: 'Start in minutes', color: 'text-success-400', bg: 'bg-success-500/15', border: 'border-success-500/20' },
              { icon: 'support_agent', label: '24/7 Support', desc: 'Always available', color: 'text-warning-400', bg: 'bg-warning-500/15', border: 'border-warning-500/20' },
            ].map((feature) => (
              <div key={feature.label} className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl p-4">
                <div className={`w-10 h-10 rounded-lg ${feature.bg} ${feature.border} border flex items-center justify-center flex-shrink-0`}>
                  <span className={`material-symbols-outlined text-xl ${feature.color}`}>{feature.icon}</span>
                </div>
                <div className="flex-1">
                  <div className="text-xs text-gray-400 mb-1">{feature.label}</div>
                  <div className="text-sm font-semibold text-white">{feature.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Role info */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Available Roles</p>
            <div className="flex flex-col gap-2">
              {[
                { role: 'Vendor', desc: 'Supplier partner', color: 'bg-primary-400' },
                { role: 'Procurement', desc: 'Purchase officer', color: 'bg-success-400' },
                { role: 'Manager', desc: 'Approver role', color: 'bg-warning-400' },
              ].map((r) => (
                <div
                  key={r.role}
                  onClick={() => setRole(r.role.toLowerCase().replace(' ', '_'))}
                  className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-lg cursor-pointer hover:bg-primary-500/15 hover:border-primary-500/30 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full ${r.color} flex-shrink-0`} />
                    <span className="text-sm text-gray-300 font-medium">{r.role}</span>
                  </div>
                  <span className="text-xs text-gray-500">{r.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT: Registration Form */}
        <section className="flex-1 p-8 md:p-12 flex flex-col justify-center bg-gray-900">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-6 md:hidden">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg">
              <span className="material-symbols-outlined text-white text-xl">hub</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">VendorBridge</h1>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">Procurement ERP</p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">Create Account</h2>
            <p className="text-sm text-gray-400 mt-1">Register user profiles and supplier credentials.</p>
          </div>

        {error && (
          <div className="mb-5 p-3 bg-danger-900/30 border border-danger-500/30 rounded-lg flex items-center gap-2 text-danger-400 text-sm">
            <span className="material-symbols-outlined text-base">error</span>
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 p-3 bg-success-900/30 border border-success-500/30 rounded-lg flex items-center gap-2 text-success-400 text-sm">
            <span className="material-symbols-outlined text-base">check_circle</span>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Username */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Username *</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">person</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  placeholder="Enter login username"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Password *</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">lock</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  placeholder="Password"
                />
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Full Name *</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">badge</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  placeholder="John Doe"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Email Address *</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  placeholder="email@company.com"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Phone Number</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">phone</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  placeholder="+1 234 567"
                />
              </div>
            </div>

            {/* Country */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Country</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">public</span>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  placeholder="e.g. IN, US, CA"
                />
              </div>
            </div>

            {/* Role Assignment */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-300 mb-2">System Role *</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">admin_panel_settings</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all appearance-none cursor-pointer"
                >
                  <option value="vendor">Vendor / Supplier Partner</option>
                  <option value="procurement_officer">Procurement Officer</option>
                  <option value="manager">Manager / Approver</option>
                  <option value="admin">System Admin</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">expand_more</span>
              </div>
            </div>
          </div>

          {/* Dynamic Vendor Information Section */}
          {role === 'vendor' && (
            <div className="mt-4 p-5 border border-dashed border-primary-500/30 rounded-xl bg-primary-900/20 space-y-4">
              <h4 className="text-sm text-primary-400 uppercase tracking-wider font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">business</span>
                Vendor Details
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-2">Business / Vendor Name *</label>
                  <input
                    type="text"
                    required={role === 'vendor'}
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-700 rounded-lg bg-gray-800 text-sm focus:outline-none text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    placeholder="e.g. Acme Corp Logistics"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-2">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-700 rounded-lg bg-gray-800 text-sm focus:outline-none text-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 appearance-none cursor-pointer"
                  >
                    <option value="Logistics & Freight">Logistics & Freight</option>
                    <option value="IT Infrastructure">IT Infrastructure</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Stationery">Stationery</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-2">GST / Tax Identification Number *</label>
                  <input
                    type="text"
                    required={role === 'vendor'}
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-700 rounded-lg bg-gray-800 text-sm focus:outline-none text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    placeholder="GST-123456-IN"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-2">Office Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-700 rounded-lg bg-gray-800 text-sm focus:outline-none text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    placeholder="Physical address"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Additional info */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Additional Information</label>
            <textarea
              rows="3"
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              className="w-full px-4 py-3 border border-gray-700 rounded-lg bg-gray-800 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-white resize-none"
              placeholder="Notes, business description, special requirements..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setView('login')}
              className="flex-1 py-3 border border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-800 cursor-pointer text-gray-300 transition-colors"
            >
              Back to Login
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg text-sm font-semibold hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating Account...
                </span>
              ) : 'Create Account →'}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            Already have an account?{' '}
            <button
              onClick={() => setView('login')}
              className="text-primary-400 hover:text-primary-300 font-semibold"
            >
              Sign In
            </button>
          </p>
        </div>
      </section>
    </div>
  </div>
  );
}
