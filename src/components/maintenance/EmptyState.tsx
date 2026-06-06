import React from 'react';
import type { LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon: React.ComponentType<LucideProps>;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}


export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 md:p-12 text-center',
        className
      )}
    >
      <div className="rounded-full bg-muted/50 p-5 md:p-6 mb-4">
        <Icon className="w-10 h-10 md:w-12 md:h-12 text-muted-foreground" />
      </div>

      <h3 className="text-lg md:text-xl font-semibold text-foreground mb-3">
        {title}
      </h3>

      <p className="text-sm md:text-base text-muted-foreground max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      {action && (
        <button
          onClick={action.onClick}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm md:text-base font-medium min-h-[44px] touch-manipulation"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
