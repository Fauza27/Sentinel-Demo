import { useEffect, useState, useCallback } from 'react';
import { getRecommendations, type RecommendationsResponse } from '@/services/api/prioritization';

export interface RecommendationCategory {
  category: string;
  machines: string[];
  total_cost: number;
  total_downtime: number;
  risk_level: string;
}

/**
 * Transform recommendation data to ensure machines is an array of strings
 * Handles cases where API returns objects instead of strings
 */
function transformRecommendationCategory(data: any): RecommendationCategory | null {
  if (!data) return null;

  // Ensure machines is an array of strings
  let machines: string[] = [];
  if (Array.isArray(data.machines)) {
    machines = data.machines.map((m: any) => {
      // If machine is already a string, use it
      if (typeof m === 'string') return m;
      // If machine is an object, extract product_id or id
      if (typeof m === 'object' && m !== null) {
        return m.product_id || m.id || String(m);
      }
      // Fallback to string conversion
      return String(m);
    });
  }

  return {
    category: data.category || '',
    machines,
    total_cost: data.total_cost || 0,
    total_downtime: data.total_downtime || 0,
    risk_level: data.risk_level || 'Low',
  };
}

export interface UseRecommendationsReturn {
  immediate: RecommendationCategory | null;
  today: RecommendationCategory | null;
  thisWeek: RecommendationCategory | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useRecommendations(): UseRecommendationsReturn {
  const [immediate, setImmediate] = useState<RecommendationCategory | null>(null);
  const [today, setToday] = useState<RecommendationCategory | null>(null);
  const [thisWeek, setThisWeek] = useState<RecommendationCategory | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRecommendations = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response: RecommendationsResponse = await getRecommendations();

      console.log('[useRecommendations] Raw API response:', response);

      if (response?.data) {
        // Transform each category to ensure proper data structure
        const immediateData = transformRecommendationCategory(response.data.immediate);
        const todayData = transformRecommendationCategory(response.data.today);
        const thisWeekData = transformRecommendationCategory(response.data.this_week);

        console.log('[useRecommendations] Transformed immediate:', immediateData);
        console.log('[useRecommendations] Transformed today:', todayData);
        console.log('[useRecommendations] Transformed thisWeek:', thisWeekData);

        setImmediate(immediateData);
        setToday(todayData);
        setThisWeek(thisWeekData);
      } else {
        // If response doesn't have data property, set all to null
        setImmediate(null);
        setToday(null);
        setThisWeek(null);
      }
    } catch (e: any) {
      console.error('[useRecommendations] Error:', e);
      setError(e instanceof Error ? e : new Error(String(e)));
      // Reset data on error
      setImmediate(null);
      setToday(null);
      setThisWeek(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return {
    immediate,
    today,
    thisWeek,
    isLoading,
    error,
    refetch: fetchRecommendations,
  };
}

export default useRecommendations;
