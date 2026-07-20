import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiGrid, FiUploadCloud, FiSettings, FiX, FiShield } from 'react-icons/fi';

const links = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/upload', label: 'Upload Logs', icon: FiUploadCloud },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed z-50 h-full w-64 shrink-0 border-r border-white/5 bg-base-900/95 transition-transform duration-300 md:sticky md:top-0 md:translate-x-0 md:bg-base-900/40 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 md:hidden">
          <div className="flex items-center gap-2">
            <FiShield className="text-accent-400" />
            <span className="font-semibold text-white">SOC Dashboard</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <FiX size={20} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 px-3 py-4">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-accent-500/15 text-accent-400 shadow-[inset_0_0_0_1px_rgba(79,140,255,0.25)]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mx-3 mt-6 rounded-xl border border-white/5 bg-base-800/50 p-4 text-xs text-slate-500">
          <p className="font-medium text-slate-300">Security Operations Center</p>
          <p className="mt-1">Monitoring enterprise audit trails in real time.</p>
        </div>
      </aside>
    </>
  );
}
