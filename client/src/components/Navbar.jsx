import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiShield, FiMenu } from 'react-icons/fi';

export default function Navbar({ onToggleSidebar }) {
  const location = useLocation();

  const pageTitles = {
    '/': 'Dashboard',
    '/upload': 'Upload Logs',
    '/settings': 'Settings',
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-base-950/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white md:hidden"
            aria-label="Toggle sidebar"
          >
            <FiMenu size={20} />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/15 text-accent-400">
              <FiShield size={18} />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-white">SOC Audit Dashboard</p>
              <p className="text-[11px] text-slate-500">{pageTitles[location.pathname] || 'Audit Logs'}</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-base-800/60 px-3 py-1.5 text-xs text-slate-400 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            Live System
          </div>
        </div>
      </div>
    </header>
  );
}
