import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';


export function PriorityCardSkeleton() {
  return (
    <article
      className={cn(
        'glass-card rounded-lg p-3 md:p-4',
        'border-2 border-border/50',
        'animate-pulse'
      )}
    >
      {/* Row 1: Rank, ID, Severity, Score */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
          <Skeleton className="h-5 w-8" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-8 w-16" />
      </div>

      {/* Row 2: Failure Type */}
      <Skeleton className="h-5 w-3/4 mb-3" />

      {/* Row 3: Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        <Skeleton className="h-16 rounded-md" />
        <Skeleton className="h-16 rounded-md" />
        <Skeleton className="h-16 rounded-md" />
        <Skeleton className="h-16 rounded-md hidden md:block" />
      </div>

      {/* Row 4: Impact, Technician, Cost */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 mb-3">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-8 w-24" />
      </div>

      {/* Row 5: Urgency & Parts */}
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-7 w-20" />
      </div>
    </article>
  );
}

export default PriorityCardSkeleton;
