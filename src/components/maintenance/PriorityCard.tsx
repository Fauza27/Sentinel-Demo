import React from 'react';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { type PriorityQueueItem } from '@/services/api/prioritization';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type Props = { item: PriorityQueueItem };

export default function PriorityCard({ item }: Props) {
  const urgency = item.urgency_category || 'N/A';
  const severity = item.failure_prediction?.severity || 'Unknown';

  const formatCost = (v?: number) => {
    if (!v && v !== 0) return '-';
    if (v >= 1000000) return `Rp ${(v / 1000000).toFixed(1)}M`;
    return `Rp ${v.toLocaleString('id-ID')}`;
  };

  // Get border color based on urgency category
  const getUrgencyBorderColor = () => {
    if (urgency.includes('IMMEDIATE')) return 'border-red-500/70';
    if (urgency.includes('TODAY')) return 'border-orange-500/70';
    if (urgency.includes('WEEK')) return 'border-blue-500/70';
    return 'border-green-500/70';
  };

  const getSeverityColor = () => {
    switch (severity) {
    case 'Critical':
      return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'High':
      return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    case 'Medium':
      return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    default:
      return 'bg-green-500/20 text-green-400 border-green-500/30';
    }
  };

  const getProbabilityColor = () => {
    const probability = item.metrics?.probability ?? 0;
    if (probability < 33) return 'bg-green-500/20 text-green-400';
    if (probability < 66) return 'bg-amber-500/20 text-amber-400';
    return 'bg-red-500/20 text-red-400';
  };

  const getRULColor = () => {
    const rul = item.metrics?.remaining_useful_life ?? 0;
    if (rul > 100) return 'bg-green-500/20 text-green-400';
    if (rul >= 50) return 'bg-amber-500/20 text-amber-400';
    return 'bg-red-500/20 text-red-400';
  };

  // Impact level color (muted) - Critical should be red, not green
  const getImpactColor = () => {
    switch (item.business_impact_level) {
    case 'Critical':
      return 'bg-red-500/20 text-red-400';
    case 'High':
      return 'bg-orange-500/20 text-orange-400';
    case 'Medium':
      return 'bg-amber-500/20 text-amber-400';
    default:
      return 'bg-green-500/20 text-green-400';
    }
  };

  const partsAvailability = item.spare_parts_availability || 'Unknown';
  const showPartsWarning = partsAvailability === 'Limited' || partsAvailability === 'Unavailable';

  const getPartsAvailabilityColor = () => {
    switch (partsAvailability) {
    case 'Available':
      return 'bg-green-500/20 text-green-400 border-green-500/30';
    case 'Limited':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    case 'Unavailable':
      return 'bg-red-500/20 text-red-400 border-red-500/30';
    default:
      return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const priorityScore = item.priority_score ?? 0;
  const probability = item.metrics?.probability ?? 0;
  const rul = item.metrics?.remaining_useful_life ?? 0;
  const totalCost = item.cost_impact?.total_estimated_cost ?? 0;

  return (
    <TooltipProvider>
      <article
        className={cn(
          'glass-card rounded-lg p-4 md:p-5',
          'border-2 transition-all duration-200',
          'hover:shadow-xl hover:scale-[1.02] hover:-translate-y-1 cursor-pointer',
          getUrgencyBorderColor()
        )}
      >
        {/* Row 1: Rank, ID, Severity, Score with Tooltip */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <Badge className="text-xs md:text-sm px-2.5 py-1 bg-primary/20 text-primary-foreground border-primary/30">
              #{item.rank}
            </Badge>
            <Badge className="text-sm md:text-base px-2.5 py-1 bg-accent/20 text-accent-foreground border-accent/30 font-bold">
              {item.product_id}
            </Badge>
            <Badge className={cn('text-xs md:text-sm px-2.5 py-1 border', getSeverityColor())}>
              {severity}
            </Badge>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className="flex items-center gap-1.5 bg-primary/10 px-3 py-2 rounded-md text-base md:text-lg font-bold text-primary-foreground shrink-0 border border-primary/20 min-w-[70px] justify-center cursor-help"
                data-testid="priority-score"
              >
                <AlertCircle className="w-5 h-5" />
                <span>{priorityScore.toFixed(0)}</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-xs p-3">
              <div className="space-y-2">
                <p className="font-semibold text-sm">Priority Score Calculation</p>
                <div className="text-xs space-y-1 text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Failure Probability:</span>
                    <span className="font-medium text-foreground">{probability.toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Business Impact:</span>
                    <span className="font-medium text-foreground">{item.business_impact_level || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>RUL Urgency:</span>
                    <span className="font-medium text-foreground">{rul}h remaining</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cost Impact:</span>
                    <span className="font-medium text-foreground">{formatCost(totalCost)}</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground pt-1 border-t border-border/50">
                  Higher scores indicate more urgent maintenance needs.
                </p>
              </div>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Row 2: Failure Type */}
        <p className="text-base md:text-lg font-semibold text-foreground mb-3 leading-tight line-clamp-2">
          {item.failure_prediction?.predicted_failure_type || 'Unknown'}
        </p>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 mb-3" data-testid="metrics-grid">
          <div
            className={cn('rounded-md p-3 text-center font-bold min-h-[60px] flex flex-col justify-center', getProbabilityColor())}
            data-testid="metric-probability"
          >
            <div className="text-lg md:text-xl">
              {probability.toFixed(0)}%
            </div>
            <div className="text-xs mt-1 opacity-80">Probability</div>
          </div>
          <div
            className={cn('rounded-md p-3 text-center font-bold min-h-[60px] flex flex-col justify-center', getImpactColor())}
            data-testid="metric-impact"
          >
            <div className="text-lg md:text-xl">{item.business_impact_level || 'N/A'}</div>
            <div className="text-xs mt-1 opacity-80">Impact</div>
          </div>
          <div
            className={cn('rounded-md p-3 text-center font-bold min-h-[60px] flex flex-col justify-center', getRULColor())}
            data-testid="metric-rul"
          >
            <div className="text-lg md:text-xl">
              {rul}h
            </div>
            <div className="text-xs mt-1 opacity-80">RUL</div>
          </div>
          <div
            className="bg-primary/10 rounded-md p-3 text-center border border-primary/20 min-h-[60px] flex flex-col justify-center"
            data-testid="metric-cost"
          >
            <div className="font-bold text-accent text-base md:text-lg">
              {formatCost(totalCost)}
            </div>
            <div className="text-xs text-primary-foreground/70 mt-1">Cost</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <Badge
            className={cn(
              'text-sm md:text-base px-4 py-2 border font-semibold text-center min-h-[44px] flex items-center justify-center',
              urgency.includes('IMMEDIATE')
                ? 'bg-red-500/20 text-red-400 border-red-500/30'
                : urgency.includes('TODAY')
                  ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                  : urgency.includes('WEEK')
                    ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                    : 'bg-green-500/20 text-green-400 border-green-500/30'
            )}
          >
            {urgency.includes('IMMEDIATE')
              ? 'Immediate'
              : urgency.includes('TODAY')
                ? 'Today'
                : urgency.includes('WEEK')
                  ? 'This Week'
                  : 'Low Priority'}
          </Badge>
          <Badge
            className={cn(
              'text-sm md:text-base px-4 py-2 border font-semibold text-center min-h-[44px] flex items-center justify-center gap-2',
              getPartsAvailabilityColor()
            )}
            data-testid="parts-availability"
            data-availability={partsAvailability}
          >
            {showPartsWarning && (
              <AlertTriangle className="w-4 h-4" data-testid="parts-warning-icon" />
            )}
            <span>Parts: {partsAvailability}</span>
          </Badge>
        </div>
      </article>
    </TooltipProvider>
  );
}
