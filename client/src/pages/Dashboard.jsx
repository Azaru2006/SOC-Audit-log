import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { FiTrash2, FiDownload } from 'react-icons/fi';
import { logsApi } from '../services/api';
import { useLogFilters } from '../context/LogFilterContext';
import DashboardCards from '../components/DashboardCards';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import LogTable from '../components/LogTable';
import Pagination from '../components/Pagination';
import LogDetailsDrawer from '../components/LogDetailsDrawer';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Dashboard() {
  const { filters, updateFilter, updateFilters, setPage, resetFilters } = useLogFilters();

  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deletingAll, setDeletingAll] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined));
      const { data } = await logsApi.getLogs(params);
      setLogs(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.message || 'Failed to load logs');
    } finally {
      setLoadingLogs(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const { data } = await logsApi.getStats();
      setStats(data.stats);
    } catch (err) {
      toast.error(err.message || 'Failed to load stats');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleDeleteConfirm = async () => {
    if (!pendingDelete) return;
    setDeleteLoading(true);
    try {
      await logsApi.deleteLog(pendingDelete._id);
      toast.success('Log deleted');
      setPendingDelete(null);
      fetchLogs();
      fetchStats();
    } catch (err) {
      toast.error(err.message || 'Failed to delete log');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteAllConfirm = async () => {
    setDeleteLoading(true);
    try {
      const { data } = await logsApi.deleteAllLogs();
      toast.success(`Deleted ${data.deletedCount} logs`);
      setDeletingAll(false);
      fetchLogs();
      fetchStats();
    } catch (err) {
      toast.error(err.message || 'Failed to delete logs');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExportView = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-page-${filters.page}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold text-white">Security Audit Overview</h1>
        <p className="text-sm text-slate-500">Real-time visibility into system-wide audit activity.</p>
      </div>

      <DashboardCards stats={stats} loading={loadingStats} />

      <FilterPanel
        filters={filters}
        onApply={(draft) => updateFilters(draft)}
        onReset={resetFilters}
      />

      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <SearchBar value={filters.search} onChange={(val) => updateFilter('search', val)} />
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={handleExportView}>
            <FiDownload size={14} /> Export View
          </button>
          <button className="btn-danger" onClick={() => setDeletingAll(true)}>
            <FiTrash2 size={14} /> Delete All
          </button>
        </div>
      </div>

      <LogTable
        logs={logs}
        loading={loadingLogs}
        onRowClick={setSelectedLog}
        onDelete={setPendingDelete}
        sort={filters.sort}
        order={filters.order}
        onSortChange={({ sort, order }) => updateFilters({ sort, order })}
      />

      {!loadingLogs && logs.length > 0 && (
        <div className="glass-panel">
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}

      <LogDetailsDrawer log={selectedLog} onClose={() => setSelectedLog(null)} />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this log?"
        message={`This will permanently remove the audit log for "${pendingDelete?.actor}". This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={deletingAll}
        title="Delete ALL audit logs?"
        message="This will permanently remove every log record in the system. This action is irreversible."
        confirmLabel="Delete Everything"
        loading={deleteLoading}
        onConfirm={handleDeleteAllConfirm}
        onCancel={() => setDeletingAll(false)}
      />
    </div>
  );
}
