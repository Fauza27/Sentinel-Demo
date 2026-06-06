import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface ErrorDisplayProps {
  message: string;
  title?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function ErrorDisplay({
  message,
  title = 'Something went wrong',
  onRetry,
  isRetrying = false,
  className,
}: ErrorDisplayProps) {
  return (
    <Card
      className={cn(
        'border-destructive/30 bg-destructive/5',
        className
      )}
      data-testid="error-display"
    >
      <CardContent className="flex flex-col items-center justify-center py-8 text-center">
        <AlertCircle
          className="h-12 w-12 text-destructive mb-4"
          aria-hidden="true"
        />
        <h3 className="text-lg font-semibold text-foreground mb-2">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground max-w-md mb-4">
          {message}
        </p>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={isRetrying}
            className={cn(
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
      </CardContent>
    </Card>
  );
}
