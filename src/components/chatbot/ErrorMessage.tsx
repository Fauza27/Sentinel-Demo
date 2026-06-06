import * as React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function ErrorMessage({
  message,
  onRetry,
  isRetrying = false,
  className,
}: ErrorMessageProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg',
        'bg-destructive/10 border border-destructive/30',
        'text-destructive',
        className
      )}
      role="alert"
      data-testid="error-message"
    >
      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">Something went wrong</p>
        <p className="text-sm text-destructive/80 mt-1">{message}</p>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={isRetrying}
            className={cn(
              'mt-3 h-8 px-3',
              'border-destructive/30 text-destructive',
              'hover:bg-destructive/10 hover:text-destructive'
            )}
            data-testid="retry-button"
          >
            <RefreshCw
              className={cn('h-4 w-4 mr-2', isRetrying && 'animate-spin')}
              aria-hidden="true"
            />
            {isRetrying ? 'Retrying...' : 'Try again'}
          </Button>
        )}
      </div>
    </div>
  );
}

export default ErrorMessage;
