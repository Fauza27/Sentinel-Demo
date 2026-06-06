import React from 'react';
import { PartStatusCard } from './PartStatusCard';
import { PartStatusCardSkeleton } from './PartStatusCardSkeleton';
import type { PartStatusPanelProps } from '@/types/digitalTwin';

export function PartStatusPanel({
  parts,
  selectedPart,
  onPartSelect,
  isLoading = false
}: PartStatusPanelProps) {

  const gridClassName = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full';

  if (isLoading) {
    return (
      <div className="space-y-3 w-full" data-testid="part-status-panel-loading">
        <h3 className="text-sm font-semibold text-muted-foreground mb-2">
          Part Status
        </h3>
        <div className={gridClassName}>
          {[1, 2, 3, 4].map((i) => (
            <PartStatusCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 w-full" data-testid="part-status-panel">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Components
        </h3>
      </div>

      {parts.length === 0 ? (
        <div className="text-sm text-muted-foreground text-center py-4 border rounded-md border-dashed">
          No parts available
        </div>
      ) : (
        <div className={gridClassName}>
          {parts.map((part) => (
            <PartStatusCard
              key={part.part_name}
              part={part}
              isSelected={selectedPart === part.part_name}
              onClick={() => onPartSelect(part.part_name)}
            />
          ))}
        </div>
      )}
    </div>
  );
}