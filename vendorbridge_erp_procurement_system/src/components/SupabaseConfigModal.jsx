import React, { useState } from 'react';
import { db } from '../services/db';

export default function SupabaseConfigModal({ isOpen, onClose, onConfigUpdated }) {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [success, setSuccess] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    db.saveConfig(url, key);
    db.loadConfig();
    setSuccess('Supabase configuration saved! Reloading application data...');
    setTimeout(() => {
      setSuccess('');
      onConfigUpdated();
      onClose();
    }, 1500);
  };

  const handleDisconnect = () => {
    db.saveConfig('', '');
    db.loadConfig();
    setUrl('');
    setKey('');
    setSuccess('Disconnected from Supabase! Switched to LocalStorage fallback.');
    setTimeout(() => {
      setSuccess('');
      onConfigUpdated();
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  const isConnected = db.isSupabaseConnected();

  return (
    <div className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-md w-full p-card-padding shadow-xl">
        <div className="flex justify-between items-center mb-4 border-b border-outline-variant pb-2">
          <h3 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">database</span>
            Database Settings
          </h3>
          <button onClick={onClose} className="text-on-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {isConnected ? (
          <div className="space-y-4">
            <div className="p-3 bg-[#dcfce7] border border-[#166534]/20 rounded-lg text-sm text-[#166534] flex items-center gap-2">
              <span className="material-symbols-outlined">check_circle</span>
              <div>
                <span className="font-bold">Connected to Supabase!</span>
                <p className="text-xs mt-0.5">The application is running dynamically with your remote DB.</p>
              </div>
            </div>
            <button
              onClick={handleDisconnect}
              className="w-full py-2 bg-error text-on-error font-label-md text-label-md rounded-lg hover:bg-error/90 transition-colors"
            >
              Disconnect & Use Demo Database
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <p className="text-sm text-on-surface-variant">
              Connect to your real Supabase instance. If left empty, the application uses local database storage.
            </p>
            
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">SUPABASE URL</label>
              <input
                type="url"
                required
                placeholder="https://your-project.supabase.co"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full px-3 py-2 border border-outline-variant rounded-lg bg-surface text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">SUPABASE ANON KEY</label>
              <input
                type="text"
                required
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full px-3 py-2 border border-outline-variant rounded-lg bg-surface text-sm focus:outline-none focus:border-primary"
              />
            </div>

            {success && (
              <div className="p-2.5 bg-[#dcfce7] border border-[#166534]/20 text-[#166534] rounded text-xs">
                {success}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md hover:bg-primary transition-colors"
              >
                Connect DB
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
