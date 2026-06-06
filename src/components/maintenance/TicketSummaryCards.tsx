import React from 'react';
import {
  Calendar,
  Clock,
  RefreshCw,
  DollarSign,
  Ticket
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useTicketSummary } from '@/hooks/useTicketSummary';
import { cn } from '@/lib/utils';

interface TicketSummaryCardsProps {
  className?: string;
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  isLoading?: boolean;
  className?: string;
  /** Optional tooltip text to show on hover */
  tooltipText?: string;
}

function StatCard({ title, value, icon, isLoading, className, tooltipText }: StatCardProps) {
  if (isLoading) {
    return (
      <Card className={cn('p-3 md:p-4', className)}>
        <CardContent className="p-0">
          <div className="flex items-center justify-between mb-2">
            <Skeleton className="h-3 md:h-4 w-16 md:w-20" />
            <Skeleton className="h-4 md:h-5 w-4 md:w-5 rounded" />
          </div>
          <Skeleton className="h-6 md:h-8 w-12 md:w-16" />
        </CardContent>
      </Card>
    );
  }

  const valueElement = (
    <div className="text-lg md:text-2xl font-bold truncate" title={tooltipText ? undefined : value.toString()} style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
      {value}
    </div>
  );

  return (
    <Card className={cn('p-3 md:p-4 touch-manipulation hover:shadow-lg hover:scale-[1.02] transition-all duration-200 cursor-pointer', className)}>
      <CardContent className="p-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs md:text-sm font-medium text-muted-foreground truncate pr-2" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
            {title}
          </span>
          <div className="text-muted-foreground flex-shrink-0 h-4 w-4 md:h-5 md:w-5">
            {icon}
          </div>
        </div>
        {tooltipText ? (
          <Tooltip>
            <TooltipTrigger asChild>
              {valueElement}
            </TooltipTrigger>
            <TooltipContent>
              <p>{tooltipText}</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          valueElement
        )}
      </CardContent>
    </Card>
  );
}

export function TicketSummaryCards({ className }: TicketSummaryCardsProps) {
  const {
    summary,
    loading,
    error,
    totalCostFormatted,
    formattedMTTR,
    formattedRepeatFailureRate
  } = useTicketSummary('month'); // Use month period to get current month data

  if (error) {
    return (
      <div className={cn('space-y-4', className)}>
        <h2 className="text-lg font-semibold">Summary Statistics</h2>
        <Card className="p-4">
          <CardContent className="p-0">
            <div className="text-center text-red-600">
              <p className="text-sm">Failed to load summary data</p>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className={cn('space-y-4', className)}>
        {/* Header */}
        <h2 className="text-lg font-semibold">Summary Statistics</h2>

        {/* Summary Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
          {/* Total Tickets */}
          <StatCard
            className='font-bold text-accent'
            title="Total Tickets"
            value={summary?.total_tickets || 0}
            icon={<Ticket className="h-5 w-5" />}
            isLoading={loading}
          />

          {/* Monthly Tickets */}
          <StatCard
            className='font-bold text-accent'
            title="Monthly Tickets"
            value={summary?.monthly_tickets || 0}
            icon={<Calendar className="h-5 w-5" />}
            isLoading={loading}
          />

          {/* Avg. Repair Time (formerly MTTR) */}
          <StatCard
            className='font-bold text-accent'
            title="Avg. Repair Time"
            value={formattedMTTR}
            icon={<Clock className="h-5 w-5" />}
            isLoading={loading}
          />

          {/* Repeat Failure Rate */}
          <StatCard
            className='font-bold text-accent'
            title="Repeat Failure"
            value={formattedRepeatFailureRate}
            icon={<RefreshCw className="h-5 w-5" />}
            isLoading={loading}
          />

          {/* Total Cost */}
          <StatCard
            className='font-bold text-accent'
            title="Total Cost"
            value={totalCostFormatted.display}
            icon={<DollarSign className="h-5 w-5" />}
            isLoading={loading}
            tooltipText={totalCostFormatted.display !== totalCostFormatted.full ? totalCostFormatted.full : undefined}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}

export default TicketSummaryCards;