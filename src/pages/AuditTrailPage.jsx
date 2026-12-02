import React, { useMemo, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDateTime } from '../utils/formatters';

export function AuditTrailPage() {
  const { auditLogs } = useData();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (log) =>
        (log.actorName || '').toLowerCase().includes(q) ||
        (log.action || '').toLowerCase().includes(q) ||
        (log.target || '').toLowerCase().includes(q) ||
        (log.details || '').toLowerCase().includes(q)
    );
  }, [auditLogs, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Audit Trail</h1>
        <p className="mt-1 text-sm text-slate-500">
          Chronological activity log of student registrations, attendance, evaluations, and exports
        </p>
      </div>

      <div className="card-surface p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter audit logs by actor, action, or target..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Target</th>
                  <th className="px-5 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-slate-900">{log.actorName}</span>{' '}
                      <Badge variant="neutral" className="ml-1 capitalize">
                        {log.actorRole}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="navy">{log.action}</Badge>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">{log.target}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={ShieldCheck}
              title="No Audit Activity Recorded Yet"
              description="Actions performed across the portal will be recorded chronologically here."
            />
          </div>
        )}
      </div>
    </div>
  );
}
