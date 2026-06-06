import React, { useState } from 'react';
import { db } from '../services/db';

export default function Login({ onLoginSuccess, setView }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username.trim() || !password.trim()) {
      setError('Please fill in both fields.');
      setLoading(false);
      return;
    }

    try {
      const { user, error: loginError } = await db.login(username.trim(), password);
      if (loginError) {
        setError(loginError);
      } else {
        onLoginSuccess(user);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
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
        {/* LEFT: Form Panel */}
        <div className="flex-0-0-[460px] bg-gray-900 p-12 border-r border-gray-800">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg">
              <span className="material-symbols-outlined text-white text-xl">hub</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">VendorBridge</h1>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">Procurement ERP</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">Welcome back</h2>
          <p className="text-sm text-gray-400 mb-7">Sign in to access your workspace</p>

          {/* Error message */}
          {error && (
            <div className="mb-5 p-3 bg-danger-900/30 border border-danger-500/30 rounded-lg flex items-center gap-2 text-danger-400 text-sm">
              <span className="material-symbols-outlined text-base">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Username */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Username</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">person</span>
                <input
                  id="username"
                  type="text"
                  required
                  placeholder="e.g. procurement, manager, vendor_acme"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-gray-300">Password</label>
                <button
                  type="button"
                  onClick={() => alert('Demo system — contact admin to reset password.')}
                  className="text-xs text-primary-400 hover:text-primary-300"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">lock</span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 p-0"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In →'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Don't have an account?{' '}
              <button
                onClick={() => setView('register')}
                className="text-primary-400 hover:text-primary-300 font-semibold"
              >
                Register as Vendor
              </button>
            </p>
          </div>
        </div>

        {/* RIGHT: Illustration Panel */}
        <div className="flex-1 bg-gray-900 p-12 flex flex-col justify-between">
          {/* Header text */}
          <div>
            <div className="inline-flex items-center gap-2 bg-primary-500/20 border border-primary-500/30 rounded-full px-3 py-1 mb-5">
              <div className="w-1.5 h-1.5 rounded-full bg-success-400 animate-pulse" />
              <span className="text-xs text-gray-200 font-medium">System Online</span>
            </div>
            <h2 className="text-3xl font-bold text-white leading-tight mb-3">
              Streamline Your<br />
              <span className="bg-gradient-to-r from-primary-400 to-success-400 bg-clip-text text-transparent">
                Procurement
              </span>
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed max-w-[280px]">
              Manage vendors, RFQs, quotations, approvals, and purchase orders in one unified platform.
            </p>
          </div>

          {/* Stats cards */}
          <div className="flex flex-col gap-3 my-7">
            {[
              { icon: 'receipt_long', label: 'Active RFQs', value: '12', color: 'text-primary-400', bg: 'bg-primary-500/15', border: 'border-primary-500/20' },
              { icon: 'fact_check', label: 'Pending Approvals', value: '4', color: 'text-success-400', bg: 'bg-success-500/15', border: 'border-success-500/20' },
              { icon: 'shopping_cart', label: 'Purchase Orders', value: '28', color: 'text-warning-400', bg: 'bg-warning-500/15', border: 'border-warning-500/20' },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl p-4">
                <div className={`w-10 h-10 rounded-lg ${stat.bg} ${stat.border} border flex items-center justify-center flex-shrink-0`}>
                  <span className={`material-symbols-outlined text-xl ${stat.color}`}>{stat.icon}</span>
                </div>
                <div className="flex-1">
                  <div className="text-xs text-gray-400 mb-1">{stat.label}</div>
                  <div className="text-xl font-bold text-white">{stat.value}</div>
                </div>
                <span className="material-symbols-outlined text-gray-500 text-base">trending_up</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
