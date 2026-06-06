import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  simulateMaintenanceDelay,
  compareScenarios,
  getSimulationHistory,
  getMachineCurrentMetrics,
  type CompareScenarioRequest,
  type SimulationHistoryItem,
  type SimulationResponse,
  type SimulationRequest
} from '@/services/api/simulationService';

export interface UseSimulationReturn {
  simulationResult: SimulationResponse | null;
  comparisonResult: any | null;
  isSimulating: boolean;
  simulationError: string | null;
  runSimulation: (request: SimulationRequest) => Promise<void>;
  compareMultipleScenarios: (request: CompareScenarioRequest) => Promise<any>;
  clearSimulation: () => void;
  clearComparisonResult: () => void;
  simulationHistory: SimulationHistoryItem[];
  isLoadingHistory: boolean;
  historyError: string | null;
  historyTotal: number;
  getMachineMetrics: (productId: string) => Promise<any>;
}

export function useSimulation({ page = 1, limit = 20 }: { page?: number, limit?: number }): UseSimulationReturn {
  const [simulationResult, setSimulationResult] = useState<SimulationResponse | null>(null);
  const [comparisonResult, setComparisonResult] = useState<any | null>(null);
  const [simulationError, setSimulationError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const simulationMutation = useMutation({
    mutationFn: simulateMaintenanceDelay,
    onSuccess: (data) => {
      setSimulationResult(data);
      setSimulationError(null);
      // Invalidate history to refresh it
      queryClient.invalidateQueries({ queryKey: ['simulation-history'] });
    },
    onError: (error: Error) => {
      setSimulationError(error.message);
      setSimulationResult(null);
    },
  });

  const compareMutation = useMutation({
    mutationFn: compareScenarios,
    onSuccess: (data) => {
      setComparisonResult(data);
      // Invalidate history to refresh it
      queryClient.invalidateQueries({ queryKey: ['simulation-history'] });
    },
    onError: (error: Error) => {
      setSimulationError(error.message);
    },
  });

  // Simulation history query
  const {
    data: historyData,
    isLoading: isLoadingHistory,
    error: historyError,
  } = useQuery({
    queryKey: ['simulation-history', page, limit],
    queryFn: () => getSimulationHistory(page, limit),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const runSimulation = useCallback(async (request: SimulationRequest) => {
    await simulationMutation.mutateAsync(request);
  }, [simulationMutation]);

  const compareMultipleScenarios = useCallback(async (request: CompareScenarioRequest) => {
    return await compareMutation.mutateAsync(request);
  }, [compareMutation]);

  const clearSimulation = useCallback(() => {
    setSimulationResult(null);
    setSimulationError(null);
  }, []);

  const clearComparisonResult = useCallback(() => {
    setComparisonResult(null);
    setSimulationError(null);
  }, []);

  const getMachineMetrics = useCallback(async (productId: string) => {
    try {
      return await getMachineCurrentMetrics(productId);
    } catch (error) {
      throw new Error(`Failed to get machine metrics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, []);

  return {
    simulationResult,
    comparisonResult,
    isSimulating: simulationMutation.isPending || compareMutation.isPending,
    simulationError,
    runSimulation,
    compareMultipleScenarios,
    clearSimulation,
    clearComparisonResult,
    simulationHistory: historyData?.items || [],
    isLoadingHistory,
    historyError: historyError?.message || null,
    historyTotal: historyData?.total || 0,
    getMachineMetrics,
  };
}

export default useSimulation;

