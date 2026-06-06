import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type {
  MaintenanceTicket,
  TicketFilters,
  PaginationInfo,
  TicketStatus,
  MaintenanceType
} from '../types/tickets';
import { ticketAPI } from '../services/api/tickets';
import { useErrorHandler } from './useErrorHandler';

// Default filter values
const DEFAULT_FILTERS: TicketFilters = {
  page: 1,
  limit: 20,
  sort_by: 'created_at',
  sort_order: 'desc'
};

export interface UseTicketsReturn {
  // Data
  tickets: MaintenanceTicket[];
  pagination: PaginationInfo | null;
  selectedTicket: MaintenanceTicket | null;

  // Loading states
  loading: boolean;
  loadingDetail: boolean;

  // Error states
  error: string | null;
  detailError: string | null;

  // Filter state
  filters: TicketFilters;

  // Actions
  setFilters: (filters: Partial<TicketFilters>) => void;
  resetFilters: () => void;
  refreshTickets: () => Promise<void>;
  selectTicket: (ticketId: string | null) => Promise<void>;

  // Filter helpers
  setSearchTerm: (term: string) => void;
  setDateRange: (startDate?: string, endDate?: string) => void;
  setStatusFilter: (status?: TicketStatus) => void;
  setMaintenanceTypeFilter: (type?: MaintenanceType) => void;
  setProductIdFilter: (productId?: string) => void;
  setPage: (page: number) => void;
  setSorting: (sortBy: string, sortOrder: 'asc' | 'desc') => void;

  // Computed values
  hasFilters: boolean;
  totalItems: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export function useTickets(initialFilters?: Partial<TicketFilters>): UseTicketsReturn {
  // Error handler
  const errorHandler = useErrorHandler({ component: 'useTickets' });

  // State
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<MaintenanceTicket | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<TicketFilters>({
    ...DEFAULT_FILTERS,
    ...initialFilters
  });

  // Store errorHandler in a ref to avoid dependency issues
  const errorHandlerRef = useRef(errorHandler);
  errorHandlerRef.current = errorHandler;

  // Store filters in a ref to avoid stale closure issues in refreshTickets
  const filtersRef = useRef<TicketFilters>(filters);

  // Race condition fix: Track request sequence to identify stale requests
  const requestSequenceRef = useRef(0);

  // Race condition fix: AbortController for cancelling pending requests
  const abortControllerRef = useRef<AbortController | null>(null);

  // Keep filtersRef in sync with filters state
  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  // Fetch tickets function - stable reference, no dependencies that change
  const fetchTickets = useCallback(async (currentFilters: TicketFilters) => {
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

      const response = await errorHandlerRef.current.executeWithRetry(
        () => ticketAPI.getTickets(currentFilters, abortControllerRef.current?.signal),
        'getTickets',
        { metadata: { filters: currentFilters } }
      );

      // Only update state if this is still the most recent request
      if (currentSequence === requestSequenceRef.current) {
        setTickets(response.tickets);
        setPagination(response.pagination);
      }
    } catch (err) {
      // Handle AbortError gracefully - don't set error state for cancelled requests
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }

      // Only set error if this is still the most recent request
      if (currentSequence === requestSequenceRef.current) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tickets';
        setError(errorMessage);
      }
      // Error is already handled by errorHandler, no need to log again
    } finally {
      // Only update loading state if this is still the most recent request
      if (currentSequence === requestSequenceRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Fetch ticket detail - stable reference, no dependencies that change
  const fetchTicketDetail = useCallback(async (ticketId: string) => {
    try {
      setLoadingDetail(true);
      setDetailError(null);

      const ticket = await errorHandlerRef.current.executeWithRetry(
        () => ticketAPI.getTicketDetail(ticketId),
        'getTicketDetail',
        { metadata: { ticketId } }
      );

      setSelectedTicket(ticket);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch ticket detail';
      setDetailError(errorMessage);
      // Error is already handled by errorHandler
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  // Effect to fetch tickets when filters change
  useEffect(() => {
    fetchTickets(filters);
  }, [filters, fetchTickets]);

  // Cleanup on unmount - abort any pending request
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Actions
  const setFilters = useCallback((newFilters: Partial<TicketFilters>) => {
    setFiltersState((prev) => ({
      ...prev,
      ...newFilters,
      // Reset to page 1 when filters change (except when only page is changing)
      page: 'page' in newFilters ? newFilters.page! : 1
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
  }, []);

  const refreshTickets = useCallback(async () => {
    await fetchTickets(filtersRef.current);
  }, [fetchTickets]);

  const selectTicket = useCallback(async (ticketId: string | null) => {
    if (!ticketId) {
      setSelectedTicket(null);
      setDetailError(null);
      return;
    }

    await fetchTicketDetail(ticketId);
  }, [fetchTicketDetail]);

  // Filter helpers
  const setSearchTerm = useCallback((term: string) => {
    setFilters({ searchTerm: term || undefined });
  }, [setFilters]);

  const setDateRange = useCallback((startDate?: string, endDate?: string) => {
    setFilters({
      start_date: startDate || undefined,
      end_date: endDate || undefined
    });
  }, [setFilters]);

  const setStatusFilter = useCallback((status?: TicketStatus) => {
    setFilters({ status: status || undefined });
  }, [setFilters]);

  const setMaintenanceTypeFilter = useCallback((type?: MaintenanceType) => {
    setFilters({ maintenance_type: type || undefined });
  }, [setFilters]);

  const setProductIdFilter = useCallback((productId?: string) => {
    setFilters({ product_id: productId || undefined });
  }, [setFilters]);

  const setPage = useCallback((page: number) => {
    setFilters({ page });
  }, [setFilters]);

  const setSorting = useCallback((sortBy: string, sortOrder: 'asc' | 'desc') => {
    setFilters({ sort_by: sortBy, sort_order: sortOrder });
  }, [setFilters]);

  // Computed values
  const hasFilters = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { page, limit, sort_by, sort_order, ...filterFields } = filters;
    return Object.values(filterFields).some((value) =>
      value !== undefined && value !== null && value !== ''
    );
  }, [filters]);

  const totalItems = pagination?.total_items || 0;
  const currentPage = pagination?.current_page || 1;
  const totalPages = pagination?.total_pages || 1;
  const hasNextPage = pagination?.has_next || false;
  const hasPreviousPage = pagination?.has_previous || false;

  return {
    // Data
    tickets,
    pagination,
    selectedTicket,

    // Loading states
    loading,
    loadingDetail,

    // Error states
    error,
    detailError,

    // Filter state
    filters,

    // Actions
    setFilters,
    resetFilters,
    refreshTickets,
    selectTicket,

    // Filter helpers
    setSearchTerm,
    setDateRange,
    setStatusFilter,
    setMaintenanceTypeFilter,
    setProductIdFilter,
    setPage,
    setSorting,

    // Computed values
    hasFilters,
    totalItems,
    currentPage,
    totalPages,
    hasNextPage,
    hasPreviousPage
  };
}