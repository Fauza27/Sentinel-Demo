import * as React from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ConfidenceIndicatorProps, ConfidenceLevel } from '@/types/chatbot';

export function getConfidenceLevel(score: number): ConfidenceLevel {
  if (score >= 80) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
}

export function getConfidenceColor(level: ConfidenceLevel): string {
  switch (level) {
  case 'high':
    return 'bg-green-500';
  case 'medium':
    return 'bg-yellow-500';
  case 'low':
    return 'bg-red-500';
  default:
    return 'bg-muted';
  }
}

export function getConfidenceTextColor(level: ConfidenceLevel): string {
  switch (level) {
  case 'high':
    return 'text-green-500';
  case 'medium':
    return 'text-yellow-500';
  case 'low':
    return 'text-red-500';
  default:
    return 'text-muted-foreground';
  }
}

export function ConfidenceIndicator({ score, showLabel = true }: ConfidenceIndicatorProps) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const level = getConfidenceLevel(clampedScore);
  const colorClass = getConfidenceColor(level);
  const textColorClass = getConfidenceTextColor(level);

  return (
    <div
      className="flex flex-col gap-1"
      data-testid="confidence-indicator"
    >
      <div className="flex items-center gap-2">
        {showLabel && (
          <span className="text-xs text-muted-foreground">Confidence:</span>
        )}
        <div className="flex items-center gap-2 flex-1">
          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden max-w-[100px]">
            <div
              className={cn('h-full rounded-full transition-all duration-300', colorClass)}
              style={{ width: `${clampedScore}%` }}
              data-testid="confidence-bar"
            />
          </div>
          <span className={cn('text-xs font-medium', textColorClass)}>
            {Math.round(clampedScore)}%
          </span>
        </div>
      </div>

      {level === 'low' && (
        <div
          className="flex items-center gap-1 text-xs text-red-500"
          data-testid="low-confidence-disclaimer"
        >
          <AlertTriangle className="h-3 w-3" />
          <span>Low confidence - please verify this information</span>
        </div>
      )}
    </div>
  );
}

export default ConfidenceIndicator;
