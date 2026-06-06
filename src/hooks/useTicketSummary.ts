import { useState, useEffect, useCallback, useRef } from 'react';
import type { TicketSummary } from '../types/tickets';
import { ticketAPI } from '../services/api/tickets';
import { formatCurrencyAbbreviated, type FormattedCurrency } from '../utils/formatting';

export interface UseTicketSummaryReturn {
  // Data
  summary: TicketSummary | null;

  // Loading state
  loading: boolean;

  // Error state
  error: string | null;

  // Period state
  period: 'all' | 'month' | 'year';

  // Actions
  setPeriod: (period: 'all' | 'month' | 'year') => void;
  refreshSummary: () => Promise<void>;

  // Computed values
  growthPercentage: number;
  isPositiveGrowth: boolean;
  formattedTotalCost: string;
  /** Formatted currency with abbreviated display and full value for tooltip */
  totalCostFormatted: FormattedCurrency;
  formattedMTTR: string;
  formattedRepeatFailureRate: string;
}

export function useTicketSummary(initialPeriod: 'all' | 'month' | 'year' = 'month'): UseTicketSummaryReturn {
  // State
  const [summary, setSummary] = useState<TicketSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriodState] = useState<'all' | 'month' | 'year'>(initialPeriod);

  // Race condition fix: Track request sequence to identify stale requests
  const requestSequenceRef = useRef(0);

  // Race condition fix: AbortController for cancelling pending requests
  const abortControllerRef = useRef<AbortController | null>(null);

  // Fetch summary function
  const fetchSummary = useCallback(async (currentPeriod: 'all' | 'month' | 'year') => {
    // Cancel any pending request before starting a new one
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new AbortController for this request
    abortControllerRef.current = new AbortController();

    // Increment sequence number to track this request
    const currentSequence = ++requestSequenceRef.current;

    try {
      setLoading(true);
      setError(null);

      const summaryData = await ticketAPI.getTicketSummary(currentPeriod, abortControllerRef.current.signal);

      // Only update state if this is still the most recent request
      if (currentSequence === requestSequenceRef.current) {
        setSummary(summaryData);
      }
    } catch (err) {
      // Handle AbortError gracefully - don't set error state for cancelled requests
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }

      // Only set error if this is still the most recent request
      if (currentSequence === requestSequenceRef.current) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch summary';
        setError(errorMessage);
        console.error('Error fetching summary:', err);
      }
    } finally {
      // Only update loading state if this is still the most recent request
      if (currentSequence === requestSequenceRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Effect to fetch summary when period changes
  useEffect(() => {
    fetchSummary(period);
  }, [period, fetchSummary]);

  // Cleanup on unmount - abort any pending request
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Actions
  const setPeriod = useCallback((newPeriod: 'all' | 'month' | 'year') => {
    setPeriodState(newPeriod);
  }, []);

  const refreshSummary = useCallback(async () => {
    await fetchSummary(period);
  }, [period, fetchSummary]);

  // Computed values
  const growthPercentage = summary?.growth_percentage || 0;
  const isPositiveGrowth = growthPercentage > 0;

  // Use abbreviated currency formatting with tooltip support
  const totalCostFormatted = summary && summary.total_cost !== undefined && summary.total_cost !== null
    ? formatCurrencyAbbreviated(summary.total_cost)
    : { display: 'Rp 0', full: 'Rp 0' };

  // Keep legacy formattedTotalCost for backward compatibility (uses abbreviated display)
  const formattedTotalCost = totalCostFormatted.display;

  const formattedMTTR = summary && summary.mttr !== undefined && summary.mttr !== null ?
    `${summary.mttr.toFixed(1)}h` : '0h';

  const formattedRepeatFailureRate = summary && summary.repeat_failure_rate !== undefined && summary.repeat_failure_rate !== null ?
    `${summary.repeat_failure_rate.toFixed(1)}%` : '0%';

  return {
    // Data
    summary,

    // Loading state
    loading,

    // Error state
    error,

    // Period state
    period,

    // Actions
    setPeriod,
    refreshSummary,

    // Computed values
    growthPercentage,
    isPositiveGrowth,
    formattedTotalCost,
    totalCostFormatted,
    formattedMTTR,
    formattedRepeatFailureRate
  };
}