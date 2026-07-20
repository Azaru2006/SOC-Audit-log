import React from 'react';
import { FiAlertOctagon } from 'react-icons/fi';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // In production this could report to an error tracking service
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/15 text-red-400">
            <FiAlertOctagon size={28} />
          </div>
          <h1 className="text-2xl font-bold text-white">Something went wrong</h1>
          <p className="max-w-sm text-sm text-slate-500">
            An unexpected error occurred while rendering the dashboard. Try refreshing the page.
          </p>
          <button className="btn-primary mt-2" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
