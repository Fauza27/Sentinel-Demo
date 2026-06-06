import React from 'react';
import { Monitor, Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  variant?: 'no-results' | 'no-machines' | 'no-parts';
  className?: string;
}


function getIcon(variant: EmptyStateProps['variant']) {
  switch (variant) {
  case 'no-results':
    return Search;
  case 'no-parts':
    return Filter;
  default:
    return Monitor;
  }
}

function getDefaultContent(variant: EmptyStateProps['variant']) {
  switch (variant) {
  case 'no-results':
    return {
      title: 'No machines found',
      description: 'Try adjusting your filters to see more results.',
    };
  case 'no-parts':
    return {
      title: 'No parts available',
      description: 'This machine has no parts data to display.',
    };
  default:
    return {
      title: 'No machines available',
      description: 'There are no machines in the system yet.',
    };
  }
}

export function EmptyState({
  title,
  description,
  variant = 'no-results',
  className,
}: EmptyStateProps) {
  const Icon = getIcon(variant);
  const defaults = getDefaultContent(variant);

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 text-center',
        className
      )}
      data-testid="empty-state"
      data-variant={variant}
    >
      <div className="text-muted-foreground mb-4">
        <Icon
          className="h-12 w-12 mx-auto opacity-50"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </div>
      <h3 className="text-lg font-medium text-foreground mb-1">
        {title || defaults.title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-md">
        {description || defaults.description}
      </p>
    </div>
  );
}
