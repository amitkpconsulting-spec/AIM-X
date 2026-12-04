import React, { useState, useMemo } from 'react';
import { ActivityLogEntry } from '../types';
import { ActivityLogService } from '../services/activityLogService';

interface ActivityLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: string;
}

export const ActivityLogModal: React.FC<ActivityLogModalProps> = ({
  isOpen,
  onClose,
  currentUser
}) => {
  const [logs, setLogs] = useState<ActivityLogEntry[]>(() => ActivityLogService.getLogs());
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'Critical' | 'Warning' | 'Compliant' | 'Info'>('ALL');
  const [userFilter, setUserFilter] = useState<string>('ALL');
  const [dateRangeFilter, setDateRangeFilter] = useState<'ALL' | 'TODAY' | '7DAYS' | '30DAYS'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  // Unique users in logs
  const userList = Array.from(new Set(logs.map(l => l.userName)));

  // Filter logs
  const filteredLogs = logs.filter(entry => {
    // Severity filter
    if (severityFilter !== 'ALL' && entry.severity !== severityFilter) return false;

    // User filter
    if (userFilter !== 'ALL' && entry.userName !== userFilter) return false;

    // Date range filter
    if (dateRangeFilter !== 'ALL') {
      const entryDate = new Date(entry.timestamp.replace(' ', 'T')).getTime();
      const now = Date.now();
      if (dateRangeFilter === 'TODAY' && now - entryDate > 24 * 3600 * 1000) return false;
      if (dateRangeFilter === '7DAYS' && now - entryDate > 7 * 24 * 3600 * 1000) return false;
      if (dateRangeFilter === '30DAYS' && now - entryDate > 30 * 24 * 3600 * 1000) return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchText = `${entry.actionTaken} ${entry.statusChange} ${entry.details || ''} ${entry.userName}`.toLowerCase();
      if (!matchText.includes(q)) return false;
    }

    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="bg-[var(--surface)] border border-indigo-500/40 rounded-[var(--radius)] w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-log-title"
      >
        {/* Header */}
        <div className="p-6 border-b border-[var(--ink-faint)] flex items-start justify-between bg-[var(--surface-card)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">📜</span>
              <h2 id="activity-log-title" className="text-xl font-syne font-extrabold text-[var(--ink)] tracking-tight">
                Transparent Activity & Compliance Log
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              Immutable audit ledger capturing all governance changes, status transitions, and bulk remediation events.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--ink-muted)] hover:text-[var(--ink)] text-sm font-mono px-2.5 py-1 rounded hover:bg-[var(--surface)] transition"
          >
            ✕
          </button>
        </div>

        {/* Immutability Guarantee Banner */}
        <div className="bg-indigo-950/40 border-b border-indigo-500/20 px-6 py-2.5 flex items-center gap-2 text-xs font-mono text-indigo-300">
          <span>🔒</span>
          <span>
            <strong>Immutable Audit Trail:</strong> Activity Log records are append-only. Entries cannot be altered, edited, or deleted by any user or administrator.
          </span>
        </div>

        {/* Filter Controls Bar */}
        <div className="p-4 border-b border-[var(--ink-faint)] bg-[var(--surface)] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {/* Severity Filter */}
          <div>
            <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">Severity Level</label>
            <select
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value as any)}
              className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-1.5 text-xs text-[var(--ink)] font-medium focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="ALL">All Severities</option>
              <option value="Critical">Critical (Red)</option>
              <option value="Warning">Warning (Yellow)</option>
              <option value="Compliant">Compliant (Green)</option>
              <option value="Info">Info / System</option>
            </select>
          </div>

          {/* User Filter */}
          <div>
            <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">User Account</label>
            <select
              value={userFilter}
              onChange={e => setUserFilter(e.target.value)}
              className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-1.5 text-xs text-[var(--ink)] font-medium focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="ALL">All Users ({userList.length})</option>
              {userList.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          {/* Date Range Filter */}
          <div>
            <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">Date Range</label>
            <select
              value={dateRangeFilter}
              onChange={e => setDateRangeFilter(e.target.value as any)}
              className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-1.5 text-xs text-[var(--ink)] font-medium focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="ALL">All Recorded Time</option>
              <option value="TODAY">Today (Last 24 Hours)</option>
              <option value="7DAYS">Last 7 Days</option>
              <option value="30DAYS">Last 30 Days</option>
            </select>
          </div>

          {/* Search Query */}
          <div>
            <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">Search Action / Status</label>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search actions..."
              className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-1.5 text-xs text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Log Entries Table */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-[var(--ink-muted)] font-mono text-xs">
              No activity logs match the selected filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead>
                  <tr className="border-b border-[var(--ink-faint)] bg-[var(--surface-card)] text-[var(--ink-muted)] font-mono text-[11px] uppercase">
                    <th className="py-2.5 px-3">Date / Time (Timestamp)</th>
                    <th className="py-2.5 px-3">User Name</th>
                    <th className="py-2.5 px-3">Action Taken</th>
                    <th className="py-2.5 px-3">Status Change</th>
                    <th className="py-2.5 px-3 text-right">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ink-faint)]/60 text-[var(--ink)]">
                  {filteredLogs.map(entry => (
                    <tr key={entry.id} className="hover:bg-[var(--surface-card)]/40 transition-colors">
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                        {entry.timestamp}
                      </td>
                      <td className="py-3 px-3 font-medium whitespace-nowrap">
                        <span className="font-mono text-xs text-[var(--ink)]">{entry.userName}</span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[var(--ink)]">{entry.actionTaken}</div>
                        {entry.details && (
                          <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">{entry.details}</div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-slate-300 text-[11px] font-mono bg-black/20 px-2 py-0.5 rounded border border-white/5 inline-block">
                          {entry.statusChange}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold font-mono ${
                          entry.severity === 'Critical' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                          entry.severity === 'Warning' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                          entry.severity === 'Compliant' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                          'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                        }`}>
                          {entry.severity.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--ink-faint)] bg-[var(--surface-card)] flex items-center justify-between text-xs font-mono text-[var(--ink-muted)]">
          <span>Showing {filteredLogs.length} of {logs.length} logged events</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[var(--surface)] hover:bg-[var(--ink-faint)] text-[var(--ink)] border border-[var(--ink-faint)] font-semibold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
