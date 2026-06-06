import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


export function RiskMatrixSkeleton() {
  return (
    <Card className="glass-card p-4 md:p-6 animate-pulse">
      <CardHeader className="pb-3 md:pb-4 px-0">
        <CardTitle className="text-lg md:text-xl flex items-center gap-2">
          Risk Matrix
        </CardTitle>
      </CardHeader>

      <CardContent className="px-0">
        <div className="grid grid-cols-4 gap-1 md:gap-2">
          {/* Header row */}
          <div />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />

          {/* Data rows */}
          {[1, 2, 3].map((row) => (
            <React.Fragment key={row}>
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-12 md:h-14 w-full rounded-md" />
              <Skeleton className="h-12 md:h-14 w-full rounded-md" />
              <Skeleton className="h-12 md:h-14 w-full rounded-md" />
            </React.Fragment>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-4 border-t border-slate-200">
          <Skeleton className="h-4 w-20 mb-2" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-12" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default RiskMatrixSkeleton;
