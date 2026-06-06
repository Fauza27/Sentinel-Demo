import React, { useMemo } from 'react';
import { AlertTriangle, TrendingUp, Clock, DollarSign, CheckCircle2 } from 'lucide-react';
import { type PriorityQueueItem } from '@/services/api/prioritization';
import { formatCurrencyAbbreviated } from '@/utils/formatting';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Card } from '@/components/ui/card';

/**
 * Queue summary data for the entire priority queue (not just current page)
 * Used to display accurate totals in the Resource Summary panel
 */
export interface QueueSummary {
  totalItems: number;
  severityCounts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  totalCost: number;
  avgHealthScore: number;
}

type Props = {
  items: PriorityQueueItem[];
  totalQueueSummary?: QueueSummary;
};

export default function OverviewPanel({ items, totalQueueSummary }: Props) {
  // Calculate summary from current page items (fallback if no totalQueueSummary)
  const pageSummary = useMemo(() => {
    const totalCost = items.reduce((s, t) => s + (t.cost_impact?.total_estimated_cost || 0), 0);
    const avgHealthScore = items.length > 0 ? items.reduce((s, t) => s + (t.metrics?.health_score || 0), 0) / items.length : 0;
    const counts: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    items.forEach((t) => {
      const severity = t.failure_prediction?.severity || 'Low';
      const count = counts[severity] || 0;
      counts[severity] = count + 1;
    });
    return { totalCost, counts, avgHealthScore, totalItems: items.length };
  }, [items]);

  // Use totalQueueSummary if provided, otherwise fall back to page summary
  const displaySummary = useMemo(() => {
    if (totalQueueSummary) {
      return {
        totalItems: totalQueueSummary.totalItems,
        counts: {
          Critical: totalQueueSummary.severityCounts.critical,
          High: totalQueueSummary.severityCounts.high,
          Medium: totalQueueSummary.severityCounts.medium,
          Low: totalQueueSummary.severityCounts.low,
        },
        totalCost: totalQueueSummary.totalCost,
        avgHealthScore: totalQueueSummary.avgHealthScore,
      };
    }
    return pageSummary;
  }, [totalQueueSummary, pageSummary]);

  return (
    <TooltipProvider>
      <div className="space-y-3 md:space-y-4">
        <Card className="glass-card p-4 md:p-5">
          <div className="text-xs md:text-sm text-muted-foreground mb-2">Total Queue</div>
          <div className="text-4xl md:text-5xl font-bold text-primary">{displaySummary.totalItems}</div>
          <div className="text-xs md:text-sm text-muted-foreground mt-2">Maintenance items</div>
        </Card>

        {/* Severity Distribution */}
        <div className="grid grid-cols-2 gap-2 md:gap-3">
          {/* Critical - Muted red */}
          <Card className="glass-card p-3 md:p-4 border-red-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs md:text-sm font-semibold text-red-400">Critical</span>
              <div className="p-1.5 rounded-md bg-red-500/20">
                <AlertTriangle className="w-4 h-4 md:w-5 md:h-5 text-red-400" />
              </div>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-red-400">{displaySummary.counts.Critical || 0}</div>
          </Card>

          {/* High - Muted orange */}
          <Card className="glass-card p-3 md:p-4 border-orange-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs md:text-sm font-semibold text-orange-400">High</span>
              <div className="p-1.5 rounded-md bg-orange-500/20">
                <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-orange-400" />
              </div>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-orange-400">{displaySummary.counts.High || 0}</div>
          </Card>

          {/* Medium - Muted amber */}
          <Card className="glass-card p-3 md:p-4 border-amber-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs md:text-sm font-semibold text-amber-400">Medium</span>
              <div className="p-1.5 rounded-md bg-amber-500/20">
                <Clock className="w-4 h-4 md:w-5 md:h-5 text-amber-400" />
              </div>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-amber-400">{displaySummary.counts.Medium || 0}</div>
          </Card>

          {/* Low - Muted green */}
          <Card className="glass-card p-3 md:p-4 border-green-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs md:text-sm font-semibold text-green-400">Low</span>
              <div className="p-1.5 rounded-md bg-green-500/20">
                <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-green-400" />
              </div>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-green-400">{displaySummary.counts.Low || 0}</div>
          </Card>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-2 md:gap-3">
          {/* Health Score - Green icon, consistent text styling */}
          <Card className="glass-card p-3 md:p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-md bg-green-500/20">
                <TrendingUp className="w-3.5 h-3.5 text-green-400" />
              </div>
              <span className="text-xs md:text-sm font-medium text-foreground">Health</span>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-white">{displaySummary.avgHealthScore.toFixed(0)}%</div>
          </Card>

          {/* Total Cost - Amber/gold icon, consistent text styling */}
          <Card className="glass-card p-3 md:p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-md bg-amber-500/20">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <span className="text-xs md:text-sm font-medium text-foreground">Cost</span>
            </div>
            {(() => {
              const formatted = displaySummary.totalCost ? formatCurrencyAbbreviated(displaySummary.totalCost) : { display: '-', full: '-' };
              const showTooltip = formatted.display !== formatted.full;
              return showTooltip ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-2xl md:text-3xl font-bold text-white truncate cursor-help">{formatted.display}</div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{formatted.full}</p>
                  </TooltipContent>
                </Tooltip>
              ) : (
                <div className="text-2xl md:text-3xl font-bold text-white truncate">{formatted.display}</div>
              );
            })()}
          </Card>
        </div>
      </div>
    </TooltipProvider>
  );
}
