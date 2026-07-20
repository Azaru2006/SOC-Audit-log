import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCopy } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { logsApi } from '../services/api';
import { Spinner } from '../components/Loader';
import { formatDate, SEVERITY_STYLES, STATUS_STYLES } from '../utils/format';

export default function LogDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    logsApi
      .getLogById(id)
      .then(({ data }) => mounted && setLog(data.log))
      .catch((err) => mounted && setError(err.message || 'Failed to load log'))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(log, null, 2));
    toast.success('Copied to clipboard');
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size={28} />
      </div>
    );
  }

  if (error || !log) {
    return (
      <div className="glass-panel p-10 text-center">
        <p className="text-slate-400">{error || 'Log not found'}</p>
        <button className="btn-secondary mt-4" onClick={() => navigate('/')}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <button
        onClick={() => navigate('/')}
        className="flex w-fit items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <FiArrowLeft size={14} /> Back to Dashboard
      </button>

      <div className="glass-panel p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`badge ${SEVERITY_STYLES[log.severity] || ''}`}>{log.severity}</span>
          <span className={`badge ${STATUS_STYLES[log.status] || ''}`}>{log.status}</span>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Actor', log.actor],
            ['Role', log.role],
            ['Action', log.action],
            ['Resource', log.resource],
            ['Resource Type', log.resourceType],
            ['IP Address', log.ipAddress],
            ['Region', log.region],
            ['Timestamp', formatDate(log.timestamp)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
              <dd className="mt-1 text-sm text-slate-200">{value || '—'}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Raw JSON</p>
            <button className="btn-secondary px-2.5 py-1 text-xs" onClick={handleCopy}>
              <FiCopy size={13} /> Copy
            </button>
          </div>
          <pre className="max-h-[28rem] overflow-auto rounded-lg border border-white/5 bg-base-950 p-4 font-mono text-xs text-slate-300">
            {JSON.stringify(log, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
