import React from 'react';
import { useNavigate } from 'react-router-dom';
import UploadModal from '../components/UploadModal';

export default function UploadLogs() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <div>
        <h1 className="text-xl font-bold text-white">Upload Audit Logs</h1>
        <p className="text-sm text-slate-500">
          Bulk import up to 10,000+ records via CSV, JSON file, or pasted JSON.
        </p>
      </div>

      <div className="glass-panel p-4 text-xs text-slate-500">
        Required fields per record:{' '}
        <span className="font-mono text-accent-400">
          actor, role, action, resource, resourceType, ipAddress, region, severity, status, timestamp
        </span>
      </div>

      <UploadModal onUploadComplete={() => navigate('/')} />
    </div>
  );
}
