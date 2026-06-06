'use client';

import { cn } from '@/lib/utils';

interface RequiredFieldsLegendProps {
  className?: string;
}

function RequiredFieldsLegend({ className }: RequiredFieldsLegendProps) {
  return (
    <p
      className={cn('text-xs text-muted-foreground', className)}
      data-testid="required-fields-legend"
    >
      <span className="text-red-400" aria-hidden="true">*</span> indicates required field
    </p>
  );
}

export { RequiredFieldsLegend };
