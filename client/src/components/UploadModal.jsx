import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { FiUploadCloud, FiFile, FiCheckCircle, FiXCircle, FiCode } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { logsApi } from '../services/api';
import { Spinner } from './Loader';

export default function UploadModal({ onUploadComplete }) {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [mode, setMode] = useState('file'); // 'file' | 'paste'
  const [pasteText, setPasteText] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) validateAndSetFile(dropped);
  }, []);

  const validateAndSetFile = (f) => {
    const isValid = /\.(csv|json)$/i.test(f.name);
    if (!isValid) {
      toast.error('Only .csv or .json files are supported');
      return;
    }
    setFile(f);
    setResult(null);
  };

  const handleUpload = async () => {
    setUploading(true);
    setProgress(0);
    setResult(null);
    try {
      let response;
      if (mode === 'file') {
        if (!file) {
          toast.error('Please select a file first');
          setUploading(false);
          return;
        }
        response = await logsApi.uploadFile(file, setProgress);
      } else {
        let parsed;
        try {
          parsed = JSON.parse(pasteText);
        } catch {
          toast.error('Invalid JSON. Please check the syntax.');
          setUploading(false);
          return;
        }
        if (!Array.isArray(parsed)) {
          toast.error('JSON must be an array of log records');
          setUploading(false);
          return;
        }
        setProgress(50);
        response = await logsApi.uploadJson(parsed);
        setProgress(100);
      }

      setResult(response.data);
      toast.success(`Upload complete: ${response.data.inserted} inserted`);
      onUploadComplete?.();
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPasteText('');
    setResult(null);
    setProgress(0);
  };

  return (
    <div className="glass-panel p-6">
      <div className="mb-5 flex gap-2 rounded-lg bg-base-900/60 p-1">
        <button
          onClick={() => setMode('file')}
          className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
            mode === 'file' ? 'bg-accent-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Upload File
        </button>
        <button
          onClick={() => setMode('paste')}
          className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
            mode === 'paste' ? 'bg-accent-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Paste JSON
        </button>
      </div>

      {mode === 'file' ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
            dragOver ? 'border-accent-500 bg-accent-500/5' : 'border-white/10'
          }`}
        >
          {file ? (
            <>
              <FiFile size={32} className="text-accent-400" />
              <p className="text-sm font-medium text-slate-200">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
              <button className="btn-secondary mt-2" onClick={() => setFile(null)}>
                Choose a different file
              </button>
            </>
          ) : (
            <>
              <FiUploadCloud size={32} className="text-slate-500" />
              <p className="text-sm text-slate-300">
                Drag & drop a <span className="text-accent-400">.csv</span> or{' '}
                <span className="text-accent-400">.json</span> file here
              </p>
              <label className="btn-secondary cursor-pointer">
                Browse Files
                <input
                  type="file"
                  accept=".csv,.json"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && validateAndSetFile(e.target.files[0])}
                />
              </label>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FiCode size={14} /> Paste a JSON array of log records
          </div>
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={10}
            placeholder='[{"actor": "priya.s", "role": "admin", "action": "DELETE", ...}]'
            className="input-field font-mono text-xs"
          />
        </div>
      )}

      {uploading && (
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-base-700">
            <motion.div
              className="h-full bg-accent-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: 'easeOut' }}
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">{progress}% uploaded</p>
        </div>
      )}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 grid grid-cols-2 gap-3"
        >
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <FiCheckCircle size={16} />
              <span className="text-xs font-medium uppercase">Inserted</span>
            </div>
            <p className="mt-1 text-xl font-bold text-white">{result.inserted}</p>
          </div>
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
            <div className="flex items-center gap-2 text-red-400">
              <FiXCircle size={16} />
              <span className="text-xs font-medium uppercase">Rejected</span>
            </div>
            <p className="mt-1 text-xl font-bold text-white">{result.rejected}</p>
          </div>
        </motion.div>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button className="btn-secondary" onClick={reset} disabled={uploading}>
          Reset
        </button>
        <button className="btn-primary" onClick={handleUpload} disabled={uploading}>
          {uploading ? (
            <>
              <Spinner size={14} /> Uploading…
            </>
          ) : (
            'Upload Logs'
          )}
        </button>
      </div>
    </div>
  );
}
