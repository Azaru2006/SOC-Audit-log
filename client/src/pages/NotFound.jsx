import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiAlertTriangle } from 'react-icons/fi';

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-4 py-24 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
        <FiAlertTriangle size={28} />
      </div>
      <h1 className="text-4xl font-bold text-white">404</h1>
      <p className="text-sm text-slate-500">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-2">
        Back to Dashboard
      </Link>
    </motion.div>
  );
}
