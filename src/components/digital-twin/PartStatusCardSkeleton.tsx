import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function PartStatusCardSkeleton() {
  return (
    <Card className="animate-pulse" data-testid="part-status-card-skeleton">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          {/* Part name skeleton */}
          <Skeleton className="h-4 w-24" />
          {/* Status badge skeleton */}
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        {/* Health section skeleton */}
        <div>
          <div className="flex justify-between mb-1">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-10" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
        {/* Sensor data skeleton */}
        <div className="space-y-1">
          <Skeleton className="h-3 w-16" />
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
