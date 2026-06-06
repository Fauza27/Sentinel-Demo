import * as React from 'react';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Loader2,
  CheckCircle2,
  XCircle,
  Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ReasoningStepsProps, ReasoningStep, ReasoningStepStatus } from '@/types/chatbot';

export function getStatusIcon(status: ReasoningStepStatus): React.ReactNode {
  switch (status) {
  case 'pending':
    return <Clock className="h-4 w-4 text-muted-foreground" data-testid="status-pending" />;
  case 'in_progress':
    return <Loader2 className="h-4 w-4 text-primary animate-spin" data-testid="status-in-progress" />;
  case 'completed':
    return <CheckCircle2 className="h-4 w-4 text-green-500" data-testid="status-completed" />;
  case 'failed':
    return <XCircle className="h-4 w-4 text-red-500" data-testid="status-failed" />;
  default:
    return <Clock className="h-4 w-4 text-muted-foreground" />;
  }
}

export function getStatusLabel(status: ReasoningStepStatus): string {
  switch (status) {
  case 'pending':
    return 'Pending';
  case 'in_progress':
    return 'In Progress';
  case 'completed':
    return 'Completed';
  case 'failed':
    return 'Failed';
  default:
    return 'Unknown';
  }
}

function normalizeConfidence(confidence: number | undefined): number | undefined {
  if (confidence === undefined) return undefined;
  if (confidence <= 1) {
    return confidence * 100;
  }
  return confidence;
}

function ReasoningStepItem({ step, isStreamingComplete }: { step: ReasoningStep; isStreamingComplete?: boolean }) {
  const effectiveStatus = isStreamingComplete && step.status === 'in_progress'
    ? 'completed'
    : step.status;

  const normalizedConfidence = normalizeConfidence(step.confidence);

  return (
    <div
      className="flex items-start gap-3 py-2 px-3 rounded-md bg-muted/30"
      data-testid={`reasoning-step-${step.step_number}`}
    >
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
        <span className="text-xs font-medium text-primary" data-testid="step-number">
          {step.step_number}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {getStatusIcon(effectiveStatus)}
          <span className="text-sm font-medium truncate" data-testid="step-action">
            {step.action}
          </span>
        </div>

        {step.details && (
          <p className="text-xs text-muted-foreground mt-1" data-testid="step-details">
            {step.details}
          </p>
        )}

        {normalizedConfidence !== undefined && (
          <div className="flex items-center gap-1 mt-1">
            <span className="text-xs text-muted-foreground">Confidence:</span>
            <span
              className={cn(
                'text-xs font-medium',
                normalizedConfidence >= 80 ? 'text-green-500' :
                  normalizedConfidence >= 50 ? 'text-yellow-500' : 'text-red-500'
              )}
              data-testid="step-confidence"
            >
              {Math.round(normalizedConfidence)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ReasoningSteps({ steps, isExpanded, onToggle, isStreamingComplete = false }: ReasoningStepsProps & { isStreamingComplete?: boolean }) {
  if (!steps || steps.length === 0) {
    return null;
  }

  return (
    <div
      className="border border-border rounded-lg overflow-hidden"
      data-testid="reasoning-steps"
    >
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2',
          'bg-muted/50 hover:bg-muted/70 transition-colors',
          'text-sm font-medium text-foreground'
        )}
        aria-expanded={isExpanded}
        aria-controls="reasoning-steps-content"
        data-testid="reasoning-steps-toggle"
      >
        {isExpanded ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
        <Brain className="h-4 w-4 text-primary" />
        <span>Reasoning Steps</span>
        <span className="ml-auto text-xs text-muted-foreground">
          {steps.length} step{steps.length !== 1 ? 's' : ''}
        </span>
      </button>

      {isExpanded && (
        <div
          id="reasoning-steps-content"
          className="p-3 space-y-2"
          data-testid="reasoning-steps-content"
        >
          {steps.map((step) => (
            <ReasoningStepItem key={step.step_number} step={step} isStreamingComplete={isStreamingComplete} />
          ))}
        </div>
      )}
    </div>
  );
}

export default ReasoningSteps;
