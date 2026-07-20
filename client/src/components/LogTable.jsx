import React from 'react';
import { motion } from 'framer-motion';
import { FiTrash2, FiEye } from 'react-icons/fi';
import { formatDate, SEVERITY_STYLES, STATUS_STYLES, truncate } from '../utils/format';
import { TableSkeleton } from './Loader';
import EmptyState from './EmptyState';

const COLUMNS = [
  { key: 'actor', label: 'Actor' },
  { key: 'role', label: 'Role' },
  { key: 'action', label: 'Action' },
  { key: 'resource', label: 'Resource' },
  { key: 'resourceType', label: 'Resource Type' },
  { key: 'ipAddress', label: 'IP Address' },
  { key: 'region', label: 'Region' },
  { key: 'severity', label: 'Severity' },
  { key: 'status', label: 'Status' },
  { key: 'timestamp', label: 'Timestamp' },
];

export default function LogTable({ logs, loading, onRowClick, onDelete, sort, order, onSortChange }) {
  if (loading) {
    return (
      <div className="glass-panel overflow-hidden">
        <TableSkeleton rows={10} columns={11} />
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <div className="glass-panel">
        <EmptyState title="No audit logs found" description="Adjust your filters, search terms, or upload new logs to get started." />
      </div>
    );
  }

  const toggleSort = (key) => {
    if (sort === key) {
      onSortChange({ sort: key, order: order === 'asc' ? 'desc' : 'asc' });
    } else {
      onSortChange({ sort: key, order: 'desc' });
    }
  };

  return (
    <div className="glass-panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="sticky top-0 z-10 bg-base-900/95 backdrop-blur">
            <tr className="border-b border-white/5 text-xs uppercase tracking-wide text-slate-500">
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className="cursor-pointer select-none whitespace-nowrap px-4 py-3 hover:text-accent-400"
                >
                  {col.label}
                  {sort === col.key && <span className="ml-1">{order === 'asc' ? '↑' : '↓'}</span>}
                </th>
              ))}
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, idx) => (
              <motion.tr
                key={log._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(idx * 0.015, 0.3) }}
                onClick={() => onRowClick(log)}
                className="cursor-pointer border-b border-white/5 transition-colors hover:bg-white/5"
              >
                <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-200">{log.actor}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-400">{log.role}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-400">{log.action}</td>
                <td className="max-w-[200px] truncate px-4 py-3 text-slate-400" title={log.resource}>
                  {truncate(log.resource, 30)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-400">{log.resourceType}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400">{log.ipAddress}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-400">{log.region}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={`badge ${SEVERITY_STYLES[log.severity] || ''}`}>{log.severity}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={`badge ${STATUS_STYLES[log.status] || ''}`}>{log.status}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-400">{formatDate(log.timestamp)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRowClick(log);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-accent-400"
                      aria-label="View details"
                    >
                      <FiEye size={15} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(log);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-red-400"
                      aria-label="Delete log"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
