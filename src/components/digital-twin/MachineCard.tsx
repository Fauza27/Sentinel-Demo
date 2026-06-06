import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getHealthColor } from '@/utils/digitalTwin/colors';
import type { MachineCardProps, AlertLevel } from '@/types/digitalTwin';

const MACHINE_TYPE_LABELS: Record<string, string> = {
  L: 'Type L',
  M: 'Type M',
  H: 'Type H',
};

function getAlertBadgeClass(alertLevel: AlertLevel | string | null): string {
  const level = alertLevel || 'Normal';
  switch (level) {
  case 'Critical':
    return 'bg-red-500/20 text-red-500 border-red-500/30';
  case 'Warning':
    return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
  case 'Info':
    return 'bg-[hsl(80,70%,54%)]/20 text-[hsl(80,70%,54%)] border-[hsl(80,70%,54%)]/30';
  case 'Maintenance':
    return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
  default:
    return 'bg-green-500/20 text-green-500 border-green-500/30';
  }
}

function getAlertLabel(alertLevel: AlertLevel | string | null): string {
  if (!alertLevel) return 'Normal';
  if (alertLevel === 'Info') return 'Caution';
  return alertLevel;
}

export function MachineCard({ machine, onClick }: MachineCardProps) {
  const healthColor = getHealthColor(machine.overall_health);
  const alertBorderClass = 'border-gray-500/50';

  const alertBadgeClass = getAlertBadgeClass(machine.alert_level);
  const alertLabel = getAlertLabel(machine.alert_level);

  return (
    <Card
      data-testid="machine-card"
      data-alert-level={machine.alert_level ?? 'Normal'}
      className={cn(
        'cursor-pointer transition-all duration-200',
        'hover:scale-[1.02] hover:shadow-lg',
        alertBorderClass
      )}
      onClick={() => onClick(machine.product_id)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle
            className="text-base font-semibold"
            data-testid="machine-product-id"
          >
            {machine.product_id}
          </CardTitle>
          <div className="flex gap-2">
            {/* Machine Type Badge */}
            <Badge
              variant="outline"
              className="text-xs"
              data-testid="machine-type-badge"
            >
              {MACHINE_TYPE_LABELS[machine.type] || machine.type}
            </Badge>

            {/* Alert Level Badge */}
            <Badge
              className={cn('text-xs border', alertBadgeClass)}
              data-testid="machine-alert-badge"
            >
              {alertLabel}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Health Percentage */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-muted-foreground">Health</span>
            <span
              className="text-sm font-medium"
              style={{ color: healthColor }}
              data-testid="machine-health-percentage"
            >
              {machine.overall_health.toFixed(1)}%
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, machine.overall_health))}%`,
                backgroundColor: healthColor
              }}
              data-testid="machine-health-bar"
            />
          </div>
        </div>

        {/* Part Status Summary */}
        <div
          className="flex items-center gap-3 text-xs"
          data-testid="machine-part-status-summary"
        >
          {machine.status_summary.critical_parts > 0 && (
            <div className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full bg-red-500"
                aria-hidden="true"
              />
              <span className="text-red-400" data-testid="critical-parts-count">
                {machine.status_summary.critical_parts} Critical
              </span>
            </div>
          )}
          {machine.status_summary.warning_parts > 0 && (
            <div className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full bg-yellow-500"
                aria-hidden="true"
              />
              <span className="text-yellow-400" data-testid="warning-parts-count">
                {machine.status_summary.warning_parts} Warning
              </span>
            </div>
          )}
          {machine.status_summary.normal_parts > 0 && (
            <div className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full bg-green-500"
                aria-hidden="true"
              />
              <span className="text-green-400" data-testid="normal-parts-count">
                {machine.status_summary.normal_parts} Normal
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}