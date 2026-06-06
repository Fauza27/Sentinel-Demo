import * as React from 'react';
import { cn } from '@/lib/utils';

export function TypingIndicator() {
  return (
    <div
      className="flex items-center gap-1 px-4 py-3"
      data-testid="typing-indicator"
      aria-label="AI is typing"
    >
      <span
        className={cn(
          'w-2 h-2 rounded-full bg-muted-foreground',
          'animate-bounce'
        )}
        style={{ animationDelay: '0ms', animationDuration: '600ms' }}
      />
      <span
        className={cn(
          'w-2 h-2 rounded-full bg-muted-foreground',
          'animate-bounce'
        )}
        style={{ animationDelay: '150ms', animationDuration: '600ms' }}
      />
      <span
        className={cn(
          'w-2 h-2 rounded-full bg-muted-foreground',
          'animate-bounce'
        )}
        style={{ animationDelay: '300ms', animationDuration: '600ms' }}
      />
    </div>
  );
}

export default TypingIndicator;
