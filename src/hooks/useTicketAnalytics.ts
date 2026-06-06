import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { TicketAnalytics } from '../types/tickets';
import { ticketAPI } from '../services/api/tickets';

export interface TopFailingMachineChartData {
  name: string;
  type: string;
  failures: number;
  cost: number;
  downtime: number;
  formattedCost: string;
}

export interface CostTrendChartData {
  month: string;
  totalCost: number;
  ticketCount: number;
  formattedCost: string;
}

export interface FailureTypeChartData {
  name: string;
  value: number;
  percentage: number;
  totalCost: number;
  color: string;
}

export interface MTBFChartData {
  name: string;
  mtbf: number;
  avgDowntime: number;
  failures: number;
}

export function formatCurrencyIDR(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

const FAILURE_TYPE_COLORS: Record<string, string> = {
  'No Failure': '#22c55e',
  'Tool Wear Failure': '#f59e0b',
  'Heat Dissipation Failure': '#ef4444',
  'Power Failure': '#8b5cf6',
  'Random Failures': '#6b7280',
  'Overstrain Failure': '#3b82f6',
};

function getFailureTypeColor(failureType: string): string {
  return FAILURE_TYPE_COLORS[failureType] || '#94a3b8';
}

export interface UseTicketAnalyticsOptions {
  enabled?: boolean;  // Controls whether to fetch data automatically
  initialPeriod?: 'month' | 'quarter' | 'year';
}

export interface UseTicketAnalyticsReturn {
  // Data
  analytics: TicketAnalytics | null;

  // Loading state
  loading: boolean;

  // Error state
  error: string | null;

  // Period state
  period: 'month' | 'quarter' | 'year';

  // Lazy loading state
  hasFetched: boolean;  // Indicates if data has been fetched at least once
  isStale: boolean;     // Indicates if data has been invalidated

  // Actions
  setPeriod: (period: 'month' | 'quarter' | 'year') => void;
  refreshAnalytics: () => Promise<void>;
  fetchAnalytics: () => Promise<void>;  // Manual trigger for initial fetch
  invalidate: () => void;               // Invalidate cache (marks data as stale)

  // Computed chart data (new API structure)
  topFailingMachinesChartData: TopFailingMachineChartData[];
  costTrendChartData: CostTrendChartData[];
  failureTypeDistributionChartData: FailureTypeChartData[];
  mtbfByTypeChartData: MTBFChartData[];

  // Legacy computed chart data (for backward compatibility)
  monthlyTrendChartData: any[];
  typeDistributionChartData: any[];
  technicianPerformanceChartData: any[];  // Deprecated: returns empty array

  // Summary statistics
  totalTicketsInPeriod: number;
  totalCostInPeriod: number;
  averageTicketsPerMonth: number;
  topPerformingTechnician: string | null;  // Deprecated: returns null
  mostCommonMaintenanceType: string | null;  // Renamed from mostCommonFailureType
  mostCommonFailureType: string | null;  // New name
}

// Overload signatures for backward compatibility
export function useTicketAnalytics(options: UseTicketAnalyticsOptions): UseTicketAnalyticsReturn;
export function useTicketAnalytics(initialPeriod?: 'month' | 'quarter' | 'year'): UseTicketAnalyticsReturn;

export function useTicketAnalytics(
  optionsOrInitialPeriod?: UseTicketAnalyticsOptions | 'month' | 'quarter' | 'year'
): UseTicketAnalyticsReturn {
  // Parse arguments - support both old and new API
  let enabled = true;
  let initialPeriod: 'month' | 'quarter' | 'year' = 'month';

  if (optionsOrInitialPeriod && typeof optionsOrInitialPeriod === 'object') {
    // New options-based API
    const options = optionsOrInitialPeriod as UseTicketAnalyticsOptions;
    enabled = options.enabled ?? true;
    initialPeriod = options.initialPeriod ?? 'month';
  } else if (optionsOrInitialPeriod) {
    // Old positional API for backward compatibility
    initialPeriod = optionsOrInitialPeriod as 'month' | 'quarter' | 'year';
  }

  // State
  const [analytics, setAnalytics] = useState<TicketAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriodState] = useState<'month' | 'quarter' | 'year'>(initialPeriod);

  // Lazy loading state
  const [hasFetched, setHasFetched] = useState(false);
  const [isStale, setIsStale] = useState(false);

  // Track enabled state for stale refetch logic
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  // Internal fetch analytics function
  const fetchAnalyticsInternal = useCallback(async (currentPeriod: 'month' | 'quarter' | 'year') => {
    try {
      setLoading(true);
      setError(null);

      const analyticsData = await ticketAPI.getTicketAnalytics(currentPeriod);
      setAnalytics(analyticsData);
      setHasFetched(true);
      setIsStale(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch analytics';
      setError(errorMessage);
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Public fetchAnalytics method for manual triggering
  const fetchAnalytics = useCallback(async () => {
    await fetchAnalyticsInternal(period);
  }, [period, fetchAnalyticsInternal]);

  // Invalidate method to mark data as stale
  const invalidate = useCallback(() => {
    setIsStale(true);
  }, []);

  // Effect to fetch analytics when period changes (only if data has been fetched before)
  // This handles the case where enabled=false initially but user manually triggers fetch
  useEffect(() => {
    if (enabled) {
      fetchAnalyticsInternal(period);
    } else if (hasFetched) {
      // If lazy loading (enabled=false) but data was already fetched, refetch on period change
      fetchAnalyticsInternal(period);
    }
  }, [period, fetchAnalyticsInternal, enabled, hasFetched]);

  // Effect to refetch when stale and enabled becomes true
  useEffect(() => {
    if (enabled && isStale) {
      fetchAnalyticsInternal(period);
    }
  }, [enabled, isStale, period, fetchAnalyticsInternal]);

  // Actions
  const setPeriod = useCallback((newPeriod: 'month' | 'quarter' | 'year') => {
    setPeriodState(newPeriod);
  }, []);

  const refreshAnalytics = useCallback(async () => {
    await fetchAnalytics(period);
  }, [period, fetchAnalytics]);

  const topFailingMachinesChartData = useMemo((): TopFailingMachineChartData[] => {
    if (!analytics?.top_failing_machines) return [];

    return analytics.top_failing_machines.map((machine) => ({
      name: machine.product_id,
      type: machine.type,
      failures: machine.failure_count,
      cost: machine.total_cost,
      downtime: machine.total_downtime,
      formattedCost: formatCurrencyIDR(machine.total_cost)
    }));
  }, [analytics]);

  const costTrendChartData = useMemo((): CostTrendChartData[] => {
    if (!analytics?.cost_trend_by_month) return [];

    return analytics.cost_trend_by_month.map((item) => ({
      month: item.month,
      totalCost: item.total_cost,
      ticketCount: item.ticket_count,
      formattedCost: formatCurrencyIDR(item.total_cost)
    }));
  }, [analytics]);

  const failureTypeDistributionChartData = useMemo((): FailureTypeChartData[] => {
    if (!analytics?.cost_by_failure_type) return [];

    return analytics.cost_by_failure_type.map((item) => ({
      name: item.failure_type,
      value: item.ticket_count,
      percentage: item.percentage,
      totalCost: item.total_cost,
      color: getFailureTypeColor(item.failure_type)
    }));
  }, [analytics]);

  const mtbfByTypeChartData = useMemo((): MTBFChartData[] => {
    if (!analytics?.mtbf_by_type) return [];

    return analytics.mtbf_by_type.map((item) => ({
      name: item.machine_type,
      mtbf: item.mtbf_hours,
      avgDowntime: item.avg_downtime,
      failures: item.failure_count
    }));
  }, [analytics]);

  const monthlyTrendChartData = useMemo(() => {
    if (!analytics?.cost_trend_by_month) return [];

    return analytics.cost_trend_by_month.map((item) => ({
      month: item.month,
      tickets: item.ticket_count,
      cost: item.total_cost,
      formattedCost: formatCurrencyIDR(item.total_cost)
    }));
  }, [analytics]);

  const typeDistributionChartData = useMemo(() => {
    if (!analytics?.cost_by_failure_type) return [];

    return analytics.cost_by_failure_type.map((item) => ({
      name: item.failure_type,
      value: item.ticket_count,
      color: getFailureTypeColor(item.failure_type),
      percentage: item.percentage.toFixed(1)
    }));
  }, [analytics]);

  const totalTicketsInPeriod = useMemo(() => {
    if (!analytics?.cost_trend_by_month) return 0;
    return analytics.cost_trend_by_month.reduce((sum, item) => sum + item.ticket_count, 0);
  }, [analytics]);

  const totalCostInPeriod = useMemo(() => {
    if (!analytics?.cost_trend_by_month) return 0;
    return analytics.cost_trend_by_month.reduce((sum, item) => sum + item.total_cost, 0);
  }, [analytics]);

  const averageTicketsPerMonth = useMemo(() => {
    if (!analytics?.cost_trend_by_month || analytics.cost_trend_by_month.length === 0) return 0;
    return totalTicketsInPeriod / analytics.cost_trend_by_month.length;
  }, [analytics, totalTicketsInPeriod]);

  const mostCommonFailureType = useMemo(() => {
    if (!analytics?.cost_by_failure_type || analytics.cost_by_failure_type.length === 0) return null;

    const topType = analytics.cost_by_failure_type.reduce((prev, current) =>
      current.ticket_count > prev.ticket_count ? current : prev
    );

    return topType.failure_type;
  }, [analytics]);

  const technicianPerformanceChartData: any[] = [];
  const topPerformingTechnician: string | null = null;

  return {
    // Data
    analytics,

    // Loading state
    loading,

    // Error state
    error,

    // Period state
    period,

    // Lazy loading state
    hasFetched,
    isStale,

    // Actions
    setPeriod,
    refreshAnalytics,
    fetchAnalytics,
    invalidate,

    // Computed chart data (new API structure)
    topFailingMachinesChartData,
    costTrendChartData,
    failureTypeDistributionChartData,
    mtbfByTypeChartData,

    // Legacy computed chart data (for backward compatibility)
    monthlyTrendChartData,
    typeDistributionChartData,
    technicianPerformanceChartData,  // Deprecated: returns empty array

    // Summary statistics
    totalTicketsInPeriod,
    totalCostInPeriod,
    averageTicketsPerMonth,
    topPerformingTechnician,  // Deprecated: returns null
    mostCommonMaintenanceType: mostCommonFailureType,  // Alias for backward compatibility
    mostCommonFailureType
  };
}