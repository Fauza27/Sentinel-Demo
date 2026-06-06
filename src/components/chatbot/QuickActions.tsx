import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { QuickActionsProps } from '@/types/chatbot';

export function QuickActions({ actions, onActionClick }: QuickActionsProps) {
  if (!actions || actions.length === 0) {
    return null;
  }

  return (
    <div
      className="flex flex-wrap gap-2 p-4"
      data-testid="quick-actions"
    >
      {actions.map((action) => {
        const IconComponent = action.icon;

        return (
          <Button
            key={action.id}
            variant="outline"
            size="sm"
            onClick={() => onActionClick(action)}
            className={cn(
              'gap-2 rounded-full',
              'border-border hover:border-primary/50',
              'hover:bg-primary/10 hover:text-primary',
              'transition-colors'
            )}
            data-testid={`quick-action-${action.id}`}
          >
            {IconComponent && <IconComponent />}
            <span>{action.label}</span>
          </Button>
        );
      })}
    </div>
  );
}

export default QuickActions;
