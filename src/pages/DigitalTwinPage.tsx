import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDigitalTwin } from '@/hooks/useDigitalTwin';
import { MachineListView } from '@/components/digital-twin/MachineListView';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

function ErrorDisplay({
  error,
  onRetry
}: {
  error: Error | null;
  onRetry: () => void;
}) {
  return (
    <div
      className='flex flex-col items-center justify-center py-12 text-center'
      data-testid='digital-twin-error'
    >
      <AlertTriangle className='h-12 w-12 text-destructive mb-4' />
      <h2 className='text-lg font-semibold mb-2'>Failed to load machines</h2>
      <p className='text-sm text-muted-foreground mb-4 max-w-md'>
        {error?.message || 'An unexpected error occurred while loading the machine list.'}
      </p>
      <Button onClick={onRetry} variant='outline'>
        <RefreshCw className='h-4 w-4 mr-2' />
        Try Again
      </Button>
    </div>
  );
}

export function DigitalTwinPage() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;

  const {
    machines,
    totalMachines,
    filteredCount,
    isLoading,
    isError,
    error,
    filters,
    setFilters,
    sortBy,
    sortOrder,
    setSorting,
    refetch,
  } = useDigitalTwin({
    page: currentPage,
    limit: ITEMS_PER_PAGE
  });

  const handleMachineClick = (productId: string) => {
    navigate(`/machines/${productId}`);
  };

  if (isError) {
    return (
      <div className='container mx-auto p-6'>
        <ErrorDisplay error={error} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div
      className='container mx-auto p-6'
      data-testid='digital-twin-page'
    >
      <MachineListView
        machines={machines}
        totalMachines={totalMachines}
        filteredCount={filteredCount}
        isLoading={isLoading}
        filters={filters}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onFilterChange={setFilters}
        onSortChange={setSorting}
        onMachineClick={handleMachineClick}
        currentPage={currentPage}
        itemsPerPage={ITEMS_PER_PAGE}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}

export default DigitalTwinPage;