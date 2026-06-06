import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock, DollarSign, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RecommendationCardProps {
  category: string;
  machines: string[];
  totalCost: number;
  totalDowntime: number;
  riskLevel: string;
  isLoading?: boolean;
}

// Get status color class based on risk level (matching Dashboard pattern)
function getStatusColor(riskLevel: string): string {
  const level = riskLevel.toLowerCase();
  if (level.includes('critical')) return 'status-critical';
  if (level.includes('high')) return 'status-warning';
  if (level.includes('medium')) return 'status-caution';
  if (level.includes('low')) return 'status-normal';
  return 'text-muted-foreground';
}

// Get background color class for icon container (matching Dashboard pattern)
function getStatusBg(riskLevel: string): string {
  const level = riskLevel.toLowerCase();
  if (level.includes('critical')) return 'bg-status-critical/20';
  if (level.includes('high')) return 'bg-status-warning/20';
  if (level.includes('medium')) return 'bg-status-caution/20';
  if (level.includes('low')) return 'bg-status-normal/20';
  return 'bg-muted/20';
}

// Get badge styling based on risk level - use dark text for light backgrounds
function getBadgeStyle(riskLevel: string): string {
  const level = riskLevel.toLowerCase();
  if (level.includes('critical')) return 'bg-status-critical text-white';
  if (level.includes('high')) return 'bg-status-warning text-black';
  if (level.includes('medium')) return 'bg-status-caution text-black';
  if (level.includes('low')) return 'bg-status-normal text-white';
  return 'bg-muted text-muted-foreground';
}

function formatCost(cost: number): string {
  if (cost >= 1000000) {
    return `Rp ${(cost / 1000000).toFixed(1)}M`;
  } else if (cost >= 1000) {
    return `Rp ${(cost / 1000).toFixed(1)}K`;
  }
  return `Rp ${cost.toLocaleString('id-ID')}`;
}

function formatCategoryName(category: string): string {
  if (category === 'immediate') return 'Immediate Action';
  if (category === 'today') return 'Today';
  if (category === 'this_week') return 'This Week';
  return category.charAt(0).toUpperCase() + category.slice(1);
}

// Get category icon based on urgency
function getCategoryIcon(category: string) {
  if (category === 'immediate') return AlertTriangle;
  if (category === 'today') return Clock;
  return Wrench;
}

export function RecommendationCard({
  category,
  machines,
  totalCost,
  totalDowntime,
  riskLevel,
  isLoading = false,
}: RecommendationCardProps) {
  const statusColor = getStatusColor(riskLevel);
  const statusBg = getStatusBg(riskLevel);
  const badgeStyle = getBadgeStyle(riskLevel);
  const machineCount = machines.length;
  const CategoryIcon = getCategoryIcon(category);

  if (isLoading) {
    return (
      <Card className="glass-card animate-pulse p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 bg-muted/40 rounded w-32" />
          <div className="h-6 bg-muted/30 rounded-full w-16" />
        </div>
        <div className="space-y-4">
          <div className="h-12 bg-muted/30 rounded" />
          <div className="h-12 bg-muted/30 rounded" />
          <div className="h-12 bg-muted/30 rounded" />
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="glass-card p-6 hover:glow-border transition-all"
      data-testid="recommendation-card"
      data-category={category}
      data-risk-level={riskLevel}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn('p-2 rounded-lg', statusBg)}>
            <CategoryIcon className={cn('w-5 h-5', statusColor)} />
          </div>
          <h3 className="text-lg font-semibold text-foreground">
            {formatCategoryName(category)}
          </h3>
        </div>
        <Badge
          className={cn('text-xs font-medium', badgeStyle)}
          data-testid="risk-level-badge"
        >
          {riskLevel}
        </Badge>
      </div>

      {/* Metrics Grid */}
      <div className="space-y-4">
        {/* Machine Count */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Machines</span>
          </div>
          <span
            className={cn('text-2xl font-bold', statusColor)}
            data-testid="machine-count"
          >
            {machineCount}
          </span>
        </div>

        {/* Total Cost */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Total Cost</span>
          </div>
          <span
            className="text-lg font-semibold text-foreground"
            data-testid="total-cost"
          >
            {formatCost(totalCost)}
          </span>
        </div>

        {/* Total Downtime */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Downtime</span>
          </div>
          <span
            className="text-lg font-semibold text-foreground"
            data-testid="total-downtime"
          >
            {totalDowntime.toFixed(1)}h
          </span>
        </div>

        {/* Machine IDs List */}
        {machineCount > 0 && (
          <div className="pt-3 border-t border-border/50">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Machine IDs</span>
            </div>
            <div
              className="flex flex-wrap gap-1.5"
              data-testid="machine-ids-list"
            >
              {machines.slice(0, 3).map((machineId) => (
                <Badge
                  key={machineId}
                  variant="secondary"
                  className="text-xs font-mono px-2 py-0.5"
                  data-testid="machine-id-badge"
                >
                  {machineId}
                </Badge>
              ))}
              {machineCount > 3 && (
                <Badge
                  variant="outline"
                  className="text-xs px-2 py-0.5 text-muted-foreground"
                  data-testid="more-machines-badge"
                >
                  +{machineCount - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export default RecommendationCard;
