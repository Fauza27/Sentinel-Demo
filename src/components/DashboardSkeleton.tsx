import React from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardSkeleton() {
  return (
    <div className='min-h-screen bg-background p-6 space-y-6 animate-in fade-in duration-500'>
      {/* Header Skeleton */}
      <div className='flex items-center justify-between'>
        <div className="space-y-2">
          <Skeleton className="h-10 w-48 rounded-lg bg-muted/50" />
          <Skeleton className="h-4 w-64 rounded-lg bg-muted/40" />
        </div>
        <Skeleton className="h-9 w-48 rounded-full bg-muted/40" />
      </div>

      {/* Machine Status Cards Skeleton */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="glass-card p-6">
            <div className='flex items-center justify-between'>
              <div className="space-y-3">
                <Skeleton className="h-4 w-24 bg-muted/40" />
                <Skeleton className="h-8 w-16 bg-muted/50" />
              </div>
              <Skeleton className="h-12 w-12 rounded-xl bg-muted/30" />
            </div>
          </Card>
        ))}
      </div>

      {/* Health Metrics & Production Summary Skeleton */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="glass-card p-6">
            <div className='flex items-center gap-3 mb-4'>
              <Skeleton className="h-5 w-5 rounded bg-muted/40" />
              <Skeleton className="h-4 w-32 bg-muted/40" />
            </div>
            <Skeleton className="h-8 w-24 bg-muted/50" />
          </Card>
        ))}
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="glass-card p-6">
            <div className='flex items-center gap-3 mb-4'>
              <Skeleton className="h-5 w-5 rounded bg-muted/40" />
              <Skeleton className="h-4 w-32 bg-muted/40" />
            </div>
            <Skeleton className="h-8 w-32 bg-muted/50" />
          </Card>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        <Card className='glass-card p-6'>
          <Skeleton className="h-6 w-64 mb-6 bg-muted/50" />
          <Skeleton className="h-[250px] w-full rounded-lg bg-muted/30" />
        </Card>
        <Card className='glass-card p-6'>
          <Skeleton className="h-6 w-64 mb-6 bg-muted/50" />
          <Skeleton className="h-[250px] w-full rounded-lg bg-muted/30" />
        </Card>
      </div>

      {/* Alerts Table Skeleton */}
      <Card className='glass-card p-6'>
        <Skeleton className="h-7 w-32 mb-6 bg-muted/50" />
        <div className="space-y-4">
          <div className="flex justify-between px-4">
            <Skeleton className="h-4 w-20 bg-muted/40" />
            <Skeleton className="h-4 w-24 bg-muted/40" />
            <Skeleton className="h-4 w-16 bg-muted/40" />
            <Skeleton className="h-4 w-20 bg-muted/40" />
            <Skeleton className="h-4 w-16 bg-muted/40" />
          </div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between py-4 border-b border-border/40 last:border-0">
              <Skeleton className="h-5 w-24 bg-muted/40" />
              <Skeleton className="h-5 w-32 bg-muted/40" />
              <Skeleton className="h-6 w-16 rounded-full bg-muted/30" />
              <Skeleton className="h-5 w-12 bg-muted/40" />
              <Skeleton className="h-6 w-20 rounded-full bg-muted/30" />
            </div>
          ))}
        </div>
      </Card>

      {/* Machine Overview Skeleton */}
      <Card className='glass-card p-6'>
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <Skeleton className="h-7 w-40 bg-muted/50" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-64 rounded-md bg-muted/30" />
            <Skeleton className="h-10 w-32 rounded-md bg-muted/30" />
            <Skeleton className="h-10 w-32 rounded-md bg-muted/30" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-8 gap-4 px-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-4 w-full bg-muted/40" />)}
          </div>
          {[...Array(8)].map((_, i) => (
            <div key={i} className="grid grid-cols-8 gap-4 py-4 border-b border-border/40 items-center">
              <Skeleton className="h-5 w-20 font-bold bg-muted/40" />
              <Skeleton className="h-6 w-16 rounded-full bg-muted/30" />
              <Skeleton className="h-6 w-24 rounded-full bg-muted/30" />
              <Skeleton className="h-5 w-12 bg-muted/40" />
              <Skeleton className="h-5 w-12 bg-muted/40" />
              <Skeleton className="h-5 w-12 bg-muted/40" />
              <Skeleton className="h-6 w-16 rounded-full bg-muted/30" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-2 w-16 rounded-full bg-muted/30" />
                <Skeleton className="h-4 w-8 bg-muted/40" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}