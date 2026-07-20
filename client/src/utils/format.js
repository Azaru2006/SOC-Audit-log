export const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const SEVERITY_STYLES = {
  LOW: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  MEDIUM: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  HIGH: 'bg-orange-500/15 text-orange-400 border border-orange-500/30',
  CRITICAL: 'bg-red-500/15 text-red-400 border border-red-500/30',
};

export const STATUS_STYLES = {
  Resolved: 'bg-accent-500/15 text-accent-400 border border-accent-500/30',
  Unresolved: 'bg-slate-500/15 text-slate-300 border border-slate-500/30',
};

export const truncate = (str, len = 40) => {
  if (!str) return '';
  return str.length > len ? `${str.slice(0, len)}…` : str;
};
