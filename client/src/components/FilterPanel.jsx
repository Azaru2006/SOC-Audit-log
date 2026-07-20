import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFilter, FiRefreshCw, FiChevronDown } from 'react-icons/fi';

const SEVERITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUS_OPTIONS = ['Resolved', 'Unresolved'];

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-slate-500">{label}</label>
      {children}
    </div>
  );
}

export default function FilterPanel({ filters, onApply, onReset }) {
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState({
    severity: filters.severity,
    status: filters.status,
    role: filters.role,
    action: filters.action,
    resourceType: filters.resourceType,
    region: filters.region,
    startDate: filters.startDate,
    endDate: filters.endDate,
  });

  const update = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const handleApply = () => onApply(draft);

  const handleReset = () => {
    const cleared = {
      severity: '',
      status: '',
      role: '',
      action: '',
      resourceType: '',
      region: '',
      startDate: '',
      endDate: '',
    };
    setDraft(cleared);
    onReset();
  };

  return (
    <div className="glass-panel p-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-sm font-semibold text-white"
      >
        <span className="flex items-center gap-2">
          <FiFilter className="text-accent-400" /> Filters
        </span>
        <FiChevronDown className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Severity">
                <select
                  className="input-field"
                  value={draft.severity}
                  onChange={(e) => update('severity', e.target.value)}
                >
                  <option value="">All</option>
                  {SEVERITY_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Status">
                <select
                  className="input-field"
                  value={draft.status}
                  onChange={(e) => update('status', e.target.value)}
                >
                  <option value="">All</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Role">
                <input
                  className="input-field"
                  placeholder="e.g. admin"
                  value={draft.role}
                  onChange={(e) => update('role', e.target.value)}
                />
              </Field>

              <Field label="Region">
                <input
                  className="input-field"
                  placeholder="e.g. us-east-1"
                  value={draft.region}
                  onChange={(e) => update('region', e.target.value)}
                />
              </Field>

              <Field label="Resource Type">
                <input
                  className="input-field"
                  placeholder="e.g. database"
                  value={draft.resourceType}
                  onChange={(e) => update('resourceType', e.target.value)}
                />
              </Field>

              <Field label="Action">
                <input
                  className="input-field"
                  placeholder="e.g. DELETE"
                  value={draft.action}
                  onChange={(e) => update('action', e.target.value)}
                />
              </Field>

              <Field label="Start Date">
                <input
                  type="date"
                  className="input-field"
                  value={draft.startDate}
                  onChange={(e) => update('startDate', e.target.value)}
                />
              </Field>

              <Field label="End Date">
                <input
                  type="date"
                  className="input-field"
                  value={draft.endDate}
                  onChange={(e) => update('endDate', e.target.value)}
                />
              </Field>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button className="btn-secondary" onClick={handleReset}>
                <FiRefreshCw size={14} /> Reset Filters
              </button>
              <button className="btn-primary" onClick={handleApply}>
                Apply Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
