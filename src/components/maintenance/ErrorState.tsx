import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryText?: string;
  className?: string;
  variant?: 'default' | 'minimal';
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'An error occurred while loading the data. Please try again.',
  onRetry,
  retryText = 'Try Again',
  className,
  variant = 'default'
}) => {
  if (variant === 'minimal') {
    return (
      <div className={cn(
        'flex items-center justify-center gap-2 text-red-600 text-sm p-4',
        className
      )}>
        <AlertTriangle className="h-4 w-4 flex-shrink-0" />
        <span>{message}</span>
        {onRetry && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRetry}
            className="text-red-600 hover:text-red-700 p-1 h-auto"
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className={cn('w-full', className)}>
      <CardContent className="flex flex-col items-center justify-center text-center p-6 md:p-8">
        <AlertTriangle className="h-12 w-12 md:h-16 md:w-16 text-red-500 mb-4" />
        <h3 className="text-lg md:text-xl font-semibold text-foreground mb-2">
          {title}
        </h3>
        <p className="text-sm md:text-base text-muted-foreground mb-4 max-w-md">
          {message}
        </p>
        {onRetry && (
          <Button
            variant="outline"
            onClick={onRetry}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            {retryText}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default ErrorState;