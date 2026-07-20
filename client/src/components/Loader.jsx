import React from 'react';

export function Spinner({ size = 24, className = '' }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-white/10 border-t-accent-500 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export function TableSkeleton({ rows = 8, columns = 10 }) {
  return (
    <div className="w-full animate-pulse">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-b border-white/5 px-4 py-3">
          {Array.from({ length: columns }).map((__, c) => (
            <div key={c} className="h-4 flex-1 rounded bg-base-700/60" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="glass-card h-28 w-full animate-pulse p-5">
      <div className="mb-3 h-3 w-1/2 rounded bg-base-700/60" />
      <div className="h-6 w-1/3 rounded bg-base-700/60" />
    </div>
  );
}
