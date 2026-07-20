import React from 'react';
import { FiArrowUp, FiArrowDown } from 'react-icons/fi';

const SORT_FIELDS = [
  { value: 'timestamp', label: 'Timestamp' },
  { value: 'severity', label: 'Severity' },
  { value: 'actor', label: 'Actor' },
  { value: 'action', label: 'Action' },
  { value: 'status', label: 'Status' },
];

export default function SortDropdown({ sort, order, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <select
        className="input-field w-auto"
        value={sort}
        onChange={(e) => onChange({ sort: e.target.value, order })}
      >
        {SORT_FIELDS.map((f) => (
          <option key={f.value} value={f.value}>
            Sort: {f.label}
          </option>
        ))}
      </select>
      <button
        className="btn-secondary px-3"
        onClick={() => onChange({ sort, order: order === 'asc' ? 'desc' : 'asc' })}
        aria-label="Toggle sort order"
        title={order === 'asc' ? 'Ascending' : 'Descending'}
      >
        {order === 'asc' ? <FiArrowUp size={14} /> : <FiArrowDown size={14} />}
      </button>
    </div>
  );
}
