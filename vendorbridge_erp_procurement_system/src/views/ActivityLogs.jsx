import React, { useEffect, useState } from 'react';
import { db } from '../services/db';

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLogs() {
      setLoading(true);
      const { data, error } = await db.getLogs();
      if (!error) {
        setLogs(data);
        setFilteredLogs(data);
      }
      setLoading(false);
    }
    loadLogs();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredLogs(logs);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredLogs(
        logs.filter(log => 
          log.username.toLowerCase().includes(q) || 
          log.action.toLowerCase().includes(q)
        )
      );
    }
  }, [searchQuery, logs]);

  if (loading) return <p className="text-center p-8">Loading audit trail...</p>;

  return (
    <div className="max-w-[800px] mx-auto flex flex-col gap-gutter">
      <div>
        <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface font-semibold capitalize">
          System Activity &amp; Audit Logs
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant dark:text-surface-variant mt-1">
          Chronological audit trail of procurement lifecycle actions executed within the system.
        </p>
      </div>

      {/* Toolbar Search */}
      <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline p-4 rounded-xl flex items-center shadow-sm">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search logs by action or user..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface dark:bg-surface-container border border-outline-variant dark:border-outline rounded-lg text-sm focus:outline-none text-on-surface dark:text-inverse-on-surface"
          />
        </div>
      </div>

      {/* Timeline List */}
      <div className="bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant dark:border-outline rounded-xl p-card-padding shadow-sm relative">
        <div className="absolute left-[39px] top-6 bottom-6 w-px bg-outline-variant/60"></div>

        <div className="space-y-6">
          {filteredLogs.length > 0 ? (
            filteredLogs.map(log => (
              <div key={log.id} className="flex gap-4 items-start relative z-10 text-xs">
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 border border-outline-variant/50">
                  <span className="material-symbols-outlined text-[16px] fill-icon">history</span>
                </div>
                <div className="flex-1 bg-surface dark:bg-surface-container p-3 rounded-lg border border-outline-variant/30 flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                  <div>
                    <p className="font-semibold text-on-surface dark:text-inverse-on-surface leading-normal">
                      {log.action}
                    </p>
                    <p className="text-[10px] text-on-surface-variant dark:text-outline/80 mt-1">
                      Logged by: <span className="font-semibold">{log.username}</span>
                    </p>
                  </div>
                  <div className="text-[10px] text-outline shrink-0 md:text-right">
                    <p>{new Date(log.timestamp).toLocaleDateString()}</p>
                    <p className="mt-0.5">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center py-8 text-on-surface-variant italic">No activity logs match your search.</p>
          )}
        </div>
      </div>
    </div>
  );
}
