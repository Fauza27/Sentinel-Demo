import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function MachineCardSkeleton() {
  return (
    <Card className="animate-pulse glass-card" data-testid="machine-card-skeleton">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          {/* Product ID skeleton */}
          <Skeleton className="h-5 w-24" />
          <div className="flex gap-2">
            {/* Type badge skeleton */}
            <Skeleton className="h-5 w-16 rounded-full" />
            {/* Alert badge skeleton */}
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Health section skeleton */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
        {/* Part status summary skeleton */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}
