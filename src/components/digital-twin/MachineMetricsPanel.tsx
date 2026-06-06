import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Activity, AlertTriangle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MachineMetricsPanelProps {
  overallHealth?: number;
  probability?: number;
  remainingUsefulLife?: number;
}

const COLOR_VARIANTS = {
  success: {
    text: 'text-green-500',
    bg: 'bg-green-500/20',
  },
  warning: {
    text: 'text-yellow-500',
    bg: 'bg-yellow-500/20',
  },
  danger: {
    text: 'text-red-500',
    bg: 'bg-red-500/20',
  },
  info: {
    text: 'text-blue-500',
    bg: 'bg-blue-500/20',
  },
};

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  variant: keyof typeof COLOR_VARIANTS;
}


function MetricCard({ title, value, icon: Icon, variant }: MetricCardProps) {
  const styles = COLOR_VARIANTS[variant];

  return (
    <Card className="shadow-sm bg-card glass-card border overflow-hidden">
      <CardContent className="flex items-center justify-between">
        <div className="flex items-center gap-5">
          <div className={cn(
            'p-4 rounded-xl flex-shrink-0 flex items-center justify-center transition-colors',
            styles.bg
          )}>
            <Icon className={cn('h-8 w-8', styles.text)} />
          </div>

          <span className="text-lg font-bold text-muted-foreground tracking-tight">
            {title}
          </span>
        </div>

        <span className={cn('text-3xl font-bold tracking-tight', styles.text)}>
          {value}
        </span>
      </CardContent>
    </Card>
  );
}

export function MachineMetricsPanel({
  overallHealth = 0,
  probability = 0,
  remainingUsefulLife = 0
}: MachineMetricsPanelProps) {

  const safeHealth = overallHealth ?? 0;
  const safeProbability = probability ?? 0;
  const safeRUL = remainingUsefulLife ?? 0;

  const healthVariant = safeHealth < 30 ? 'danger' : safeHealth < 70 ? 'warning' : 'success';

  return (
    <div className="flex flex-col gap-4 w-full">
      <MetricCard
        title="Health"
        value={`${safeHealth.toFixed(1)}%`}
        icon={Activity}
        variant={healthVariant}
      />

      <MetricCard
        title="Fail Probability"
        value={`${(safeProbability).toFixed(1)}%`}
        icon={AlertTriangle}
        variant="danger"
      />

      <MetricCard
        title="RUL (Hours)"
        value={`${safeRUL}h`}
        icon={Clock}
        variant="info"
      />
    </div>
  );
}