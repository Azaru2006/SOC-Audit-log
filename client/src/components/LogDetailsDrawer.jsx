import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiCopy, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { formatDate, SEVERITY_STYLES, STATUS_STYLES } from '../utils/format';

export default function LogDetailsDrawer({ log, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!log) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(log, null, 2));
      setCopied(true);
      toast.success('Log JSON copied to clipboard');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const fields = [
    ['Actor', log.actor],
    ['Role', log.role],
    ['Action', log.action],
    ['Resource', log.resource],
    ['Resource Type', log.resourceType],
    ['IP Address', log.ipAddress],
    ['Region', log.region],
    ['Timestamp', formatDate(log.timestamp)],
  ];

  return (
    <AnimatePresence>
      {log && (
        <>
          <motion.div
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed right-0 top-0 z-[95] h-full w-full max-w-md overflow-y-auto border-l border-white/10 bg-base-900 shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-white/5 bg-base-900/95 px-5 py-4 backdrop-blur">
              <h2 className="text-sm font-semibold text-white">Log Details</h2>
              <button onClick={onClose} className="text-slate-500 hover:text-white" aria-label="Close">
                <FiX size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              <div className="flex gap-2">
                <span className={`badge ${SEVERITY_STYLES[log.severity] || ''}`}>{log.severity}</span>
                <span className={`badge ${STATUS_STYLES[log.status] || ''}`}>{log.status}</span>
              </div>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {fields.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
                    <dd className="mt-1 break-words text-sm text-slate-200">{value || '—'}</dd>
                  </div>
                ))}
              </dl>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Raw JSON</p>
                  <button onClick={handleCopy} className="btn-secondary px-2.5 py-1 text-xs">
                    {copied ? <FiCheck size={13} /> : <FiCopy size={13} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="max-h-96 overflow-auto rounded-lg border border-white/5 bg-base-950 p-4 font-mono text-xs text-slate-300">
                  {JSON.stringify(log, null, 2)}
                </pre>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
