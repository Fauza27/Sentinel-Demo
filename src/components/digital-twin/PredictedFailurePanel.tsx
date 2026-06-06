import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PredictedFailurePanelProps } from '@/types/digitalTwin';

function getProbabilityColor(probability: number): string {
  if (probability < 30) {
    return '#22c55e'; // Green - low risk
  } else if (probability < 50) {
    return '#eab308'; // Yellow - moderate risk
  } else if (probability < 70) {
    return '#f97316'; // Orange - high risk
  } else {
    return '#ef4444'; // Red - critical risk
  }
}

function getProbabilityBadgeClass(probability: number): string {
  if (probability < 30) {
    return 'bg-green-500/20 text-green-400 border-green-500/30';
  } else if (probability < 50) {
    return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
  } else if (probability < 70) {
    return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
  } else {
    return 'bg-red-500/20 text-red-400 border-red-500/30';
  }
}

export function PredictedFailurePanel({ prediction }: PredictedFailurePanelProps) {
  if (!prediction) {
    return (
      <Card data-testid="predicted-failure-panel-empty" className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            Predicted Failure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No failure predicted at this time.
          </p>
        </CardContent>
      </Card>
    );
  }

  const probabilityColor = getProbabilityColor(prediction.probability);
  const probabilityBadgeClass = getProbabilityBadgeClass(prediction.probability);

  return (
    <Card
      data-testid="predicted-failure-panel"
      className={cn(
        'glass-card',
        prediction.probability >= 50 && 'border-orange-500/30',
        prediction.probability >= 70 && 'border-red-500/30'
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle
              className={cn(
                'h-4 w-4',
                prediction.probability >= 70 ? 'text-red-500' :
                  prediction.probability >= 50 ? 'text-orange-500' :
                    'text-yellow-500'
              )}
            />
            Predicted Failure
          </CardTitle>
          <Badge
            className={cn('text-xs', probabilityBadgeClass)}
            data-testid="failure-probability-badge"
          >
            {prediction.probability.toFixed(1)}% Risk
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Failure Type */}
        <div>
          <span className="text-xs text-muted-foreground block mb-1">
            Failure Type
          </span>
          <span
            className="text-sm font-medium"
            data-testid="failure-type"
          >
            {prediction.type}
          </span>
        </div>

        {/* Probability Bar */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">Probability</span>
            <span
              className="text-xs font-medium"
              style={{ color: probabilityColor }}
              data-testid="failure-probability"
            >
              {prediction.probability.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, prediction.probability))}%`,
                backgroundColor: probabilityColor
              }}
              data-testid="failure-probability-bar"
            />
          </div>
        </div>

        {/* Affected Parts */}
        {prediction.affected_parts.length > 0 && (
          <div data-testid="affected-parts">
            <span className="text-xs text-muted-foreground block mb-1">
              Affected Parts
            </span>
            <div className="flex flex-wrap gap-1">
              {prediction.affected_parts.map((part, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="text-xs"
                  data-testid={`affected-part-${index}`}
                >
                  {part}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
