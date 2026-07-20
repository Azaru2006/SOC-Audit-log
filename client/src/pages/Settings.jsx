import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { FiTrash2, FiInfo } from 'react-icons/fi';
import { logsApi } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Settings() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  const handleWipe = async () => {
    setLoading(true);
    try {
      const { data } = await logsApi.deleteAllLogs();
      toast.success(`Removed ${data.deletedCount} logs`);
      setConfirmOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to wipe logs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-slate-500">System configuration and data management.</p>
      </div>

      <div className="glass-panel p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <FiInfo className="text-accent-400" /> API Configuration
        </div>
        <p className="mt-2 text-sm text-slate-400">
          Connected API endpoint: <span className="font-mono text-accent-400">{apiBase}</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Change this by setting <span className="font-mono">VITE_API_BASE_URL</span> in your client{' '}
          <span className="font-mono">.env</span> file.
        </p>
      </div>

      <div className="glass-panel border border-red-500/20 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-red-400">
          <FiTrash2 /> Danger Zone
        </div>
        <p className="mt-2 text-sm text-slate-400">
          Permanently delete every audit log record from the database. This cannot be undone.
        </p>
        <button className="btn-danger mt-4" onClick={() => setConfirmOpen(true)}>
          Wipe All Audit Logs
        </button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Wipe all audit logs?"
        message="Every record will be permanently deleted from the database."
        confirmLabel="Wipe Everything"
        loading={loading}
        onConfirm={handleWipe}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
