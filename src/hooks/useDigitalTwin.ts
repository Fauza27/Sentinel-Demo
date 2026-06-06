import { useState, useCallback, useEffect } from 'react';
import { DigitalTwinService } from '@/services/api/digitalTwinService';
import type {
  MachineListItem,
  MachineFilterState,
  SortByOption,
  SortOrderOption,
} from '@/types/digitalTwin';

const DEFAULT_FILTERS: MachineFilterState = {
  machineType: null,
  alertLevel: null,
  searchQuery: '',
};

const DEFAULT_SORT_BY: SortByOption = 'health_score';
const DEFAULT_SORT_ORDER: SortOrderOption = 'asc';

export interface UseDigitalTwinParams {
  page?: number;
  limit?: number;
}

export interface UseDigitalTwinReturn {
  machines: MachineListItem[];
  totalMachines: number;
  filteredCount: number;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  filters: MachineFilterState;
  setFilters: (filters: MachineFilterState) => void;
  resetFilters: () => void;
  sortBy: SortByOption;
  sortOrder: SortOrderOption;
  setSorting: (sortBy: SortByOption, sortOrder: SortOrderOption) => void;
  refetch: () => void;
}

export function useDigitalTwin({ page = 1, limit = 8 }: UseDigitalTwinParams = {}): UseDigitalTwinReturn {
  const [filters, setFiltersState] = useState<MachineFilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortByOption>(DEFAULT_SORT_BY);
  const [sortOrder, setSortOrder] = useState<SortOrderOption>(DEFAULT_SORT_ORDER);

  const [machines, setMachines] = useState<MachineListItem[]>([]);
  const [totalMachines, setTotalMachines] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(filters.searchQuery || '');
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [filters.searchQuery]);

  // FETCH DATA
  const fetchData = useCallback(async () => {
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);

    try {
      const typeParam = filters.machineType && filters.machineType.length > 0 ? filters.machineType[0] : 'all';
      const statusParam = filters.alertLevel && filters.alertLevel.length > 0 ? filters.alertLevel[0].toLowerCase() : 'all';

      const response = await DigitalTwinService.getMachines(
        page,
        limit,
        debouncedSearchQuery,
        typeParam,
        statusParam,
        sortBy,
        sortOrder,
        controller.signal
      );

      if (response.status === 'success') {
        setMachines(response.data.machines);
        if (response.data.pagination) {
          setTotalMachines(response.data.pagination.total_items);
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        console.log('Request cancelled');
        return;
      }
      console.error('Failed to fetch machines:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }

    return () => controller.abort();

  }, [page, limit, debouncedSearchQuery, filters.machineType, filters.alertLevel, sortBy, sortOrder]);

  useEffect(() => {
    const cleanup = fetchData();
    return () => {
      cleanup.then((cancel) => cancel && cancel());
    };
  }, [fetchData]);

  // HANDLERS
  const setFilters = useCallback((newFilters: MachineFilterState) => {
    setFiltersState(newFilters);
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
  }, []);

  const setSorting = useCallback((newSortBy: SortByOption, newSortOrder: SortOrderOption) => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
  }, []);

  return {
    machines,
    totalMachines: totalMachines,
    filteredCount: totalMachines,
    isLoading,
    isError: !!error,
    error,
    filters,
    setFilters,
    resetFilters,
    sortBy,
    sortOrder,
    setSorting,
    refetch: fetchData,
  };
}

export default useDigitalTwin;