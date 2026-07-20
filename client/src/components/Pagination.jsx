import React from 'react';
import { FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight } from 'react-icons/fi';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination) return null;
  const { page, totalPages, total, limit, hasNextPage, hasPrevPage } = pagination;

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const pageNumbers = () => {
    const pages = [];
    const window = 1;
    for (let p = Math.max(1, page - window); p <= Math.min(totalPages, page + window); p++) {
      pages.push(p);
    }
    return pages;
  };

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-white/5 px-4 py-3 sm:flex-row">
      <p className="text-xs text-slate-500">
        Showing <span className="text-slate-300">{startItem}</span>–
        <span className="text-slate-300">{endItem}</span> of{' '}
        <span className="text-slate-300">{total.toLocaleString()}</span> logs
      </p>

      <div className="flex items-center gap-1">
        <button
          className="btn-secondary px-2 py-1.5"
          disabled={!hasPrevPage}
          onClick={() => onPageChange(1)}
          aria-label="First page"
        >
          <FiChevronsLeft size={14} />
        </button>
        <button
          className="btn-secondary px-2 py-1.5"
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <FiChevronLeft size={14} />
        </button>

        {pageNumbers().map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`h-8 w-8 rounded-lg text-xs font-medium transition-colors ${
              p === page
                ? 'bg-accent-500 text-white'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          className="btn-secondary px-2 py-1.5"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <FiChevronRight size={14} />
        </button>
        <button
          className="btn-secondary px-2 py-1.5"
          disabled={!hasNextPage}
          onClick={() => onPageChange(totalPages)}
          aria-label="Last page"
        >
          <FiChevronsRight size={14} />
        </button>
      </div>
    </div>
  );
}
