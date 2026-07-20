import React from 'react';
import { motion } from 'framer-motion';
import {
  FiDatabase,
  FiAlertOctagon,
  FiAlertTriangle,
  FiAlertCircle,
  FiInfo,
  FiCheckCircle,
  FiClock,
} from 'react-icons/fi';
import useCountUp from '../hooks/useCountUp';
import { CardSkeleton } from './Loader';

const CARD_CONFIG = [
  { key: 'totalLogs', label: 'Total Logs', icon: FiDatabase, color: 'text-accent-400 bg-accent-500/15' },
  { key: 'critical', label: 'Critical', icon: FiAlertOctagon, color: 'text-red-400 bg-red-500/15' },
  { key: 'high', label: 'High', icon: FiAlertTriangle, color: 'text-orange-400 bg-orange-500/15' },
  { key: 'medium', label: 'Medium', icon: FiAlertCircle, color: 'text-amber-400 bg-amber-500/15' },
  { key: 'low', label: 'Low', icon: FiInfo, color: 'text-emerald-400 bg-emerald-500/15' },
  { key: 'resolved', label: 'Resolved', icon: FiCheckCircle, color: 'text-accent-400 bg-accent-500/15' },
  { key: 'unresolved', label: 'Unresolved', icon: FiClock, color: 'text-slate-300 bg-slate-500/15' },
];

function StatCard({ label, value, icon: Icon, color, index }) {
  const animated = useCountUp(value || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ y: -3 }}
      className="glass-card group p-5 hover:border-accent-500/30 hover:shadow-glow"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${color}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-white">{animated.toLocaleString()}</p>
    </motion.div>
  );
}

export default function DashboardCards({ stats, loading }) {
  if (loading || !stats) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {Array.from({ length: 7 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
      {CARD_CONFIG.map((cfg, i) => (
        <StatCard key={cfg.key} {...cfg} value={stats[cfg.key]} index={i} />
      ))}
    </div>
  );
}
