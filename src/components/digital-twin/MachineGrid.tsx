import React from 'react';
import { MachineCard } from './MachineCard';
import { MachineCardSkeleton } from './MachineCardSkeleton';
import type { MachineGridProps } from '@/types/digitalTwin';

// Empty State Component
function EmptyState() {
  return (
    <div
      className='flex flex-col items-center justify-center py-12 text-center'
      data-testid='machine-grid-empty'
    >
      <div className='text-muted-foreground mb-2'>
        <svg
          xmlns='http://www.w3.org/2000/svg'
          className='h-12 w-12 mx-auto mb-4 opacity-50'
          fill='none'
          viewBox='0 0 24 24'
          stroke='currentColor'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={1.5}
            d='M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
          />
        </svg>
      </div>
      <h3 className='text-lg font-medium text-foreground mb-1'>
        No machines found
      </h3>
      <p className='text-sm text-muted-foreground'>
        Try adjusting your filters to see more results.
      </p>
    </div>
  );
}

export function MachineGrid({ machines, onMachineClick, isLoading = false }: MachineGridProps) {
  if (isLoading) {
    return (
      <div
        className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
        data-testid='machine-grid-loading'
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <MachineCardSkeleton key={`skeleton-${index}`} />
        ))}
      </div>
    );
  }
  if (machines.length === 0) {
    return <EmptyState />;
  }

  return (
    <div
      className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
      data-testid='machine-grid'
    >
      {machines.map((machine) => (
        <MachineCard
          key={machine.product_id}
          machine={machine}
          onClick={onMachineClick}
        />
      ))}
    </div>
  );
}
