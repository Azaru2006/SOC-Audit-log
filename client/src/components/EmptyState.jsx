import React from 'react';
import { FiInbox } from 'react-icons/fi';
import { motion } from 'framer-motion';

export default function EmptyState({
  title = 'No logs found',
  description = 'Try adjusting your filters or search terms.',
  icon: Icon = FiInbox,
  action = null,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-base-700/50 text-slate-500">
        <Icon size={28} />
      </div>
      <h3 className="text-base font-semibold text-slate-200">{title}</h3>
      <p className="max-w-sm text-sm text-slate-500">{description}</p>
      {action}
    </motion.div>
  );
}
