import { useEffect, useState, useCallback, useRef } from 'react';
import { getPriorityQueue, getDistribution, type PriorityQueueResponse, type PriorityQueueItem, type DistributionResponse, type PriorityQueueFilters } from '@/services/api/prioritization';
import type { QueueSummary } from '@/components/maintenance/OverviewPanel';

/**
 * Transform API response to match expected format
 * Handles cases where API returns flat structure instead of nested
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- API response format varies
function transformApiItem(item: Record<string, any>): PriorityQueueItem {
  // If item already matches expected structure, return as-is
  if (item.metrics && item.cost_impact && item.failure_prediction) {
    return item as PriorityQueueItem;
  }

  // Transform flat structure to nested structure
  return {
    rank: item.rank || 0,
    product_id: item.product_id || '',
    type: item.type || '',
    priority_score: item.priority_score || 0,
    urgency_category: item.urgency_category || '',
    business_impact_level: item.business_impact_level || '',
    metrics: {
      probability: item.probability || item.metrics?.probability || 0,
      health_score: item.health_score || item.metrics?.health_score || 0,
      remaining_useful_life: item.remaining_useful_life || item.metrics?.remaining_useful_life || 0,
      production_output: item.production_output || item.metrics?.production_output || 0,
    },
    cost_impact: {
      estimated_maintenance_cost: item.estimated_maintenance_cost || item.cost_impact?.estimated_maintenance_cost || 0,
      estimated_production_loss: item.estimated_production_loss || item.cost_impact?.estimated_production_loss || 0,
      total_estimated_cost: item.total_estimated_cost || item.cost_impact?.total_estimated_cost || 0,
    },
    failure_prediction: {
      predicted_failure_type: item.failure_type || item.predicted_failure_type || item.failure_prediction?.predicted_failure_type || 'Unknown',
      cascade_risk: item.cascade_risk || item.failure_prediction?.cascade_risk || 0,
      severity: item.severity || item.failure_prediction?.severity || 'Low',
    },
    recommended_action_within_hours: item.recommended_action_within_hours || 0,
    technician_required: item.technician_required || '',
    spare_parts_availability: item.spare_parts_availability || '',
  };
}

interface PaginationInfo {
  current_page: number;
  total_pages: number;
  total_items: number;
}

/**
 * Custom error class for prioritization API errors
 */
export class PrioritizationError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'PrioritizationError';
  }
}

export function usePrioritization(page = 1, limit = 50, filters?: PriorityQueueFilters) {
  const [tasks, setTasks] = useState<PriorityQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [queueSummary, setQueueSummary] = useState<QueueSummary | null>(null);

  // Track if component is mounted to prevent state updates after unmount
  const isMountedRef = useRef(true);
  // Track pending request to allow cancellation
  const abortControllerRef = useRef<AbortController | null>(null);
  // Track if initial fetch has been done to prevent duplicate calls
  const hasFetchedRef = useRef(false);
  // Track current params to detect actual changes
  const currentParamsRef = useRef({ page, limit, filters });

  const fetchData = useCallback(
    async (p: number, l: number, f?: PriorityQueueFilters, force = false) => {
      // Skip if params haven't changed and not forced, unless it's the initial fetch
      const filtersChanged = JSON.stringify(currentParamsRef.current.filters) !== JSON.stringify(f);
      if (!force && hasFetchedRef.current &&
          currentParamsRef.current.page === p &&
          currentParamsRef.current.limit === l &&
          !filtersChanged) {
        return null;
      }

      // Update current params ref
      currentParamsRef.current = { page: p, limit: l, filters: f };

      // Cancel any pending request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller for this request
      abortControllerRef.current = new AbortController();

      setLoading(true);
      setError(null);

      try {
        // Fetch both queue data and distribution data in parallel
        const [res, distributionRes]: [PriorityQueueResponse, DistributionResponse] = await Promise.all([
          getPriorityQueue(p, l, f),
          getDistribution()
        ]);

        // Check if component is still mounted before updating state
        if (!isMountedRef.current) {
          return null;
        }

        // Handle different API response formats
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- API response format varies
        let rawData: Record<string, any>[] = [];

        if (res?.data?.priority_queue) {
          rawData = res.data.priority_queue;
        } else if (Array.isArray(res?.data)) {
          // API might return data directly as array
          rawData = res.data;
        } else if (Array.isArray(res)) {
          // API might return array at top level
          rawData = res;
        }

        // Transform each item to match expected structure
        const queueData = rawData.map(transformApiItem);

        setTasks(queueData);

        // Extract pagination info from response if available
        if (res?.data?.pagination) {
          setPagination({
            current_page: res.data.pagination.current_page || p,
            total_pages: res.data.pagination.total_pages || 1,
            total_items: res.data.pagination.total_items || 0,
          });
        }

        // Build queue summary from distribution data and queue response
        // This reflects the entire queue, not just the current page
        const severityCounts = {
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
        };

        // Map distribution categories to severity counts
        if (distributionRes?.data?.distribution) {
          for (const item of distributionRes.data.distribution) {
            const category = item.category.toLowerCase();
            if (category === 'critical') {
              severityCounts.critical = item.count;
            } else if (category === 'high') {
              severityCounts.high = item.count;
            } else if (category === 'medium') {
              severityCounts.medium = item.count;
            } else if (category === 'low') {
              severityCounts.low = item.count;
            }
          }
        }

        // Calculate total cost and avg health score from current page items
        // Note: For accurate totals across all pages, we'd need a separate summary endpoint
        // For now, we estimate based on current page average * total items
        const totalItems = res?.data?.pagination?.total_items || queueData.length;
        const pageTotalCost = queueData.reduce((sum, item) => sum + (item.cost_impact?.total_estimated_cost || 0), 0);
        const pageAvgHealthScore = queueData.length > 0
          ? queueData.reduce((sum, item) => sum + (item.metrics?.health_score || 0), 0) / queueData.length
          : 0;

        // Estimate total cost based on page average (best approximation without full data)
        const avgCostPerItem = queueData.length > 0 ? pageTotalCost / queueData.length : 0;
        const estimatedTotalCost = avgCostPerItem * totalItems;

        setQueueSummary({
          totalItems,
          severityCounts,
          totalCost: estimatedTotalCost,
          avgHealthScore: pageAvgHealthScore,
        });

        setLoading(false);
        hasFetchedRef.current = true;
        return res;
      } catch (e: unknown) {
        // Check if component is still mounted before updating state
        if (!isMountedRef.current) return null;

        // Create typed error object
        let typedError: Error;

        if (e instanceof Error) {
          // Check if it's an API error with status code
          const errorMessage = e.message;
          const statusMatch = errorMessage.match(/API Error: (\d+)/);

          if (statusMatch) {
            const statusCode = parseInt(statusMatch[1], 10);

            // Provide user-friendly error messages based on status code
            if (statusCode === 401) {
              typedError = new PrioritizationError(
                'Session expired. Please log in again.',
                statusCode,
                e
              );
            } else if (statusCode === 403) {
              typedError = new PrioritizationError(
                "You don't have permission to access this resource.",
                statusCode,
                e
              );
            } else if (statusCode === 404) {
              typedError = new PrioritizationError(
                'The requested resource was not found.',
                statusCode,
                e
              );
            } else if (statusCode >= 500) {
              typedError = new PrioritizationError(
                'Server error occurred. Please try again later.',
                statusCode,
                e
              );
            } else {
              typedError = new PrioritizationError(
                `Request failed: ${errorMessage}`,
                statusCode,
                e
              );
            }
          } else if (e.name === 'AbortError') {
            // Request was cancelled, don't set error
            setLoading(false);
            return null;
          } else if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
            typedError = new PrioritizationError(
              'Unable to connect to server. Please check your connection.',
              undefined,
              e
            );
          } else {
            typedError = new PrioritizationError(
              e.message || 'An unexpected error occurred.',
              undefined,
              e
            );
          }
        } else {
          typedError = new PrioritizationError(
            'An unexpected error occurred.',
            undefined,
            e
          );
        }

        setError(typedError);
        setLoading(false);
        return null;
      }
    },
    []
  );

  // Initial fetch and fetch on page/limit/filters change
  useEffect(() => {
    fetchData(page, limit, filters);
  }, [page, limit, filters, fetchData]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      // Mark component as unmounted
      isMountedRef.current = false;

      // Cancel any pending requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const refresh = useCallback(() => {
    return fetchData(page, limit, filters, true);
  }, [page, limit, filters, fetchData]);

  return { tasks, loading, error, refresh, pagination, queueSummary };
}

export default usePrioritization;
