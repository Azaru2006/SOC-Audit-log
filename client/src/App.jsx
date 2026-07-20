import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ErrorBoundary from './components/ErrorBoundary';
import { LogFilterProvider } from './context/LogFilterContext';

import Dashboard from './pages/Dashboard';
import UploadLogs from './pages/UploadLogs';
import LogDetails from './pages/LogDetails';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <LogFilterProvider>
      <div className="flex min-h-screen">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-h-screen flex-1 flex-col">
          <Navbar onToggleSidebar={() => setSidebarOpen((o) => !o)} />

          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 md:px-6">
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/upload" element={<UploadLogs />} />
                <Route path="/logs/:id" element={<LogDetails />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </ErrorBoundary>
          </main>

          <footer className="border-t border-white/5 px-6 py-4 text-center text-xs text-slate-600">
            SOC Audit Log Dashboard &copy; {new Date().getFullYear()} — Built for enterprise security operations.
          </footer>
        </div>
      </div>
    </LogFilterProvider>
  );
}
