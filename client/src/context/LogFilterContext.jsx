import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const DEFAULT_FILTERS = {
  search: '',
  severity: '',
  status: '',
  role: '',
  action: '',
  resourceType: '',
  region: '',
  startDate: '',
  endDate: '',
  sort: 'timestamp',
  order: 'desc',
  page: 1,
  limit: 20,
};

const LogFilterContext = createContext(null);

export function LogFilterProvider({ children }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === 'page' ? value : 1 }));
  }, []);

  const updateFilters = useCallback((partial) => {
    setFilters((prev) => ({ ...prev, ...partial, page: 1 }));
  }, []);

  const setPage = useCallback((page) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const value = useMemo(
    () => ({ filters, updateFilter, updateFilters, setPage, resetFilters }),
    [filters, updateFilter, updateFilters, setPage, resetFilters]
  );

  return <LogFilterContext.Provider value={value}>{children}</LogFilterContext.Provider>;
}

export function useLogFilters() {
  const ctx = useContext(LogFilterContext);
  if (!ctx) throw new Error('useLogFilters must be used within a LogFilterProvider');
  return ctx;
}
