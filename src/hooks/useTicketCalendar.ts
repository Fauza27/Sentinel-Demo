import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { CalendarDay, TicketFilters } from '../types/tickets';
import { ticketAPI } from '../services/api/tickets';

export interface UseTicketCalendarOptions {
  enabled?: boolean;  // Controls whether to fetch data automatically
  initialStart?: Date;
  initialEnd?: Date;
  filters?: Partial<TicketFilters>;
}

export interface UseTicketCalendarReturn {
  // Data
  calendarData: CalendarDay[];

  // Loading state
  loading: boolean;

  // Error state
  error: string | null;

  // Date range state
  dateRange: { start: Date; end: Date };

  // Lazy loading state
  hasFetched: boolean;  // Indicates if data has been fetched at least once
  isStale: boolean;     // Indicates if data has been invalidated

  // Actions
  setDateRange: (start: Date, end: Date) => void;
  refreshCalendar: () => Promise<void>;
  fetchCalendar: () => Promise<void>;  // Manual trigger for initial fetch
  invalidate: () => void;              // Invalidate cache (marks data as stale)
  goToNextMonth: () => void;
  goToPreviousMonth: () => void;
  goToToday: () => void;

  // Calendar helpers
  getDayData: (date: Date) => CalendarDay | null;
  hasConflicts: (date: Date) => boolean;
  getTotalCostForDate: (date: Date) => number;
  getTotalDowntimeForDate: (date: Date) => number;
  getTicketCountForDate: (date: Date) => number;

  // Computed values
  currentMonth: string;
  currentYear: number;
  totalCostInRange: number;
  totalDowntimeInRange: number;
  totalTicketsInRange: number;
  daysWithConflicts: number;
  conflictDates: Date[];
}

// Overload signatures for backward compatibility
export function useTicketCalendar(options: UseTicketCalendarOptions): UseTicketCalendarReturn;
export function useTicketCalendar(
  initialStart?: Date,
  initialEnd?: Date,
  filters?: Partial<TicketFilters>
): UseTicketCalendarReturn;

export function useTicketCalendar(
  optionsOrInitialStart?: UseTicketCalendarOptions | Date,
  initialEnd?: Date,
  filters?: Partial<TicketFilters>
): UseTicketCalendarReturn {
  // Parse arguments - support both old and new API
  let enabled = true;
  let initialStart: Date | undefined;
  let resolvedFilters: Partial<TicketFilters> | undefined;

  if (optionsOrInitialStart && typeof optionsOrInitialStart === 'object' && !(optionsOrInitialStart instanceof Date)) {
    // New options-based API
    const options = optionsOrInitialStart as UseTicketCalendarOptions;
    enabled = options.enabled ?? true;
    initialStart = options.initialStart;
    initialEnd = options.initialEnd;
    resolvedFilters = options.filters;
  } else {
    // Old positional API for backward compatibility
    initialStart = optionsOrInitialStart as Date | undefined;
    resolvedFilters = filters;
  }
  // Default to current month if no initial dates provided
  const defaultStart = initialStart || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const defaultEnd = initialEnd || new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);

  // State
  const [calendarData, setCalendarData] = useState<CalendarDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRangeState] = useState<{ start: Date; end: Date }>({
    start: defaultStart,
    end: defaultEnd
  });

  // Lazy loading state
  const [hasFetched, setHasFetched] = useState(false);
  const [isStale, setIsStale] = useState(false);

  // Track enabled state for stale refetch logic
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  // Internal fetch calendar function
  const fetchCalendarInternal = useCallback(async (start: Date, end: Date, currentFilters?: Partial<TicketFilters>) => {
    try {
      setLoading(true);
      setError(null);

      const startDate = start.toISOString().split('T')[0];
      const endDate = end.toISOString().split('T')[0];

      const data = await ticketAPI.getTicketCalendar(startDate, endDate, currentFilters);
      setCalendarData(data);
      setHasFetched(true);
      setIsStale(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch calendar data';
      setError(errorMessage);
      console.error('Error fetching calendar:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Public fetchCalendar method for manual triggering
  const fetchCalendar = useCallback(async () => {
    await fetchCalendarInternal(dateRange.start, dateRange.end, resolvedFilters);
  }, [dateRange, resolvedFilters, fetchCalendarInternal]);

  // Invalidate method to mark data as stale
  const invalidate = useCallback(() => {
    setIsStale(true);
  }, []);

  // Effect to fetch calendar when date range or filters change (only when enabled)
  useEffect(() => {
    if (enabled) {
      fetchCalendarInternal(dateRange.start, dateRange.end, resolvedFilters);
    }
  }, [dateRange, resolvedFilters, fetchCalendarInternal, enabled]);

  // Effect to refetch when stale and enabled becomes true
  useEffect(() => {
    if (enabled && isStale) {
      fetchCalendarInternal(dateRange.start, dateRange.end, resolvedFilters);
    }
  }, [enabled, isStale, dateRange, resolvedFilters, fetchCalendarInternal]);

  // Actions
  const setDateRange = useCallback((start: Date, end: Date) => {
    setDateRangeState({ start, end });
  }, []);

  const refreshCalendar = useCallback(async () => {
    await fetchCalendarInternal(dateRange.start, dateRange.end, resolvedFilters);
  }, [dateRange, resolvedFilters, fetchCalendarInternal]);

  const goToNextMonth = useCallback(() => {
    const nextMonth = new Date(dateRange.start.getFullYear(), dateRange.start.getMonth() + 1, 1);
    const nextMonthEnd = new Date(dateRange.start.getFullYear(), dateRange.start.getMonth() + 2, 0);
    setDateRange(nextMonth, nextMonthEnd);
  }, [dateRange.start, setDateRange]);

  const goToPreviousMonth = useCallback(() => {
    const prevMonth = new Date(dateRange.start.getFullYear(), dateRange.start.getMonth() - 1, 1);
    const prevMonthEnd = new Date(dateRange.start.getFullYear(), dateRange.start.getMonth(), 0);
    setDateRange(prevMonth, prevMonthEnd);
  }, [dateRange.start, setDateRange]);

  const goToToday = useCallback(() => {
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    setDateRange(monthStart, monthEnd);
  }, [setDateRange]);

  // Calendar helpers
  const getDayData = useCallback((date: Date): CalendarDay | null => {
    if (!Array.isArray(calendarData)) return null;
    const dateString = date.toISOString().split('T')[0];
    return calendarData.find((day) => day.date === dateString) || null;
  }, [calendarData]);

  const hasConflicts = useCallback((date: Date): boolean => {
    const dayData = getDayData(date);
    return dayData ? dayData.conflicts.length > 0 : false;
  }, [getDayData]);

  const getTotalCostForDate = useCallback((date: Date): number => {
    const dayData = getDayData(date);
    return dayData ? dayData.total_cost : 0;
  }, [getDayData]);

  const getTotalDowntimeForDate = useCallback((date: Date): number => {
    const dayData = getDayData(date);
    return dayData ? dayData.total_downtime : 0;
  }, [getDayData]);

  const getTicketCountForDate = useCallback((date: Date): number => {
    const dayData = getDayData(date);
    return dayData ? dayData.tickets.length : 0;
  }, [getDayData]);

  // Computed values
  const currentMonth = useMemo(() => {
    return dateRange.start.toLocaleDateString('id-ID', { month: 'long' });
  }, [dateRange.start]);

  const currentYear = useMemo(() => {
    return dateRange.start.getFullYear();
  }, [dateRange.start]);

  const totalCostInRange = useMemo(() => {
    if (!Array.isArray(calendarData)) return 0;
    return calendarData.reduce((sum, day) => sum + day.total_cost, 0);
  }, [calendarData]);

  const totalDowntimeInRange = useMemo(() => {
    if (!Array.isArray(calendarData)) return 0;
    return calendarData.reduce((sum, day) => sum + day.total_downtime, 0);
  }, [calendarData]);

  const totalTicketsInRange = useMemo(() => {
    if (!Array.isArray(calendarData)) return 0;
    return calendarData.reduce((sum, day) => sum + day.tickets.length, 0);
  }, [calendarData]);

  const daysWithConflicts = useMemo(() => {
    if (!Array.isArray(calendarData)) return 0;
    return calendarData.filter((day) => day.conflicts.length > 0).length;
  }, [calendarData]);

  const conflictDates = useMemo(() => {
    if (!Array.isArray(calendarData)) return [];
    return calendarData
      .filter((day) => day.conflicts.length > 0)
      .map((day) => new Date(day.date));
  }, [calendarData]);

  return {
    // Data
    calendarData,

    // Loading state
    loading,

    // Error state
    error,

    // Date range state
    dateRange,

    // Lazy loading state
    hasFetched,
    isStale,

    // Actions
    setDateRange,
    refreshCalendar,
    fetchCalendar,
    invalidate,
    goToNextMonth,
    goToPreviousMonth,
    goToToday,

    // Calendar helpers
    getDayData,
    hasConflicts,
    getTotalCostForDate,
    getTotalDowntimeForDate,
    getTicketCountForDate,

    // Computed values
    currentMonth,
    currentYear,
    totalCostInRange,
    totalDowntimeInRange,
    totalTicketsInRange,
    daysWithConflicts,
    conflictDates
  };
}