import { useState, useCallback, useEffect } from 'react';
import type { MachineDetailData } from '@/services/api/digitalTwinService';
import { DigitalTwinService } from '@/services/api/digitalTwinService';

export interface UseMachineDetailReturn {
  machineData: MachineDetailData | null;
  selectedPart: string | null;
  setSelectedPart: (partName: string | null) => void;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useMachineDetail(productId: string | null): UseMachineDetailReturn {
  const [machineData, setMachineData] = useState<MachineDetailData | null>(null);
  const [selectedPart, setSelectedPartState] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!productId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await DigitalTwinService.getMachineDetail(productId);
      if (response.status === 'success') {
        setMachineData(response.data);
      }
    } catch (err) {
      console.error('Error fetching machine detail:', err);
      setError(err instanceof Error ? err : new Error('Failed to load machine data'));
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  // Fetch initial data
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const setSelectedPart = useCallback((partName: string | null) => {
    setSelectedPartState(partName);
  }, []);

  return {
    machineData,
    selectedPart,
    setSelectedPart,
    isLoading,
    isError: !!error,
    error,
    refetch: fetchData,
  };
}

export default useMachineDetail;