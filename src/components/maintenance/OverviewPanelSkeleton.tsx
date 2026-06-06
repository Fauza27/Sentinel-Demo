import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';


export function OverviewPanelSkeleton() {
  return (
    <div className="space-y-2.5 animate-pulse">
      {/* Total Count Card */}
      <Skeleton className="h-24 rounded-lg" />

      {/* Severity Distribution Grid */}
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
      </div>
    </div>
  );
}

export default OverviewPanelSkeleton;
