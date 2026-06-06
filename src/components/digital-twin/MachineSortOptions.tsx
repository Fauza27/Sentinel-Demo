import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { MachineSortOptionsProps, SortByOption, SortOrderOption } from '@/types/digitalTwin';

const SORT_BY_OPTIONS: { value: SortByOption; label: string }[] = [
  { value: 'health_score', label: 'Health Score' },
  { value: 'probability', label: 'Failure Probability' },
];

export function MachineSortOptions({ sortBy, sortOrder, onSortChange }: MachineSortOptionsProps) {
  const handleSortByChange = (value: string) => {
    onSortChange(value as SortByOption, sortOrder);
  };

  const handleToggleSortOrder = () => {
    const newOrder: SortOrderOption = sortOrder === 'asc' ? 'desc' : 'asc';
    onSortChange(sortBy, newOrder);
  };

  return (
    <div
      className="flex items-end gap-2"
      data-testid="machine-sort-options"
    >
      {/* Sort By Dropdown */}
      <div className="flex flex-col gap-1">
        <label
          className="text-xs text-muted-foreground"
          htmlFor="sort-by-select"
        >
          Sort By
        </label>
        <Select
          value={sortBy}
          onValueChange={handleSortByChange}
        >
          <SelectTrigger
            id="sort-by-select"
            className="w-[160px]"
            data-testid="sort-by-select"
          >
            <SelectValue placeholder="Sort by..." />
          </SelectTrigger>
          <SelectContent>
            {SORT_BY_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                data-testid={`sort-option-${option.value}`}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sort Order Toggle Button */}
      <Button
        variant="outline"
        size="icon"
        onClick={handleToggleSortOrder}
        className="h-9 w-9"
        data-testid="sort-order-toggle"
        aria-label={`Sort ${sortOrder === 'asc' ? 'ascending' : 'descending'}`}
      >
        {sortOrder === 'asc' ? (
          <ArrowUp className="h-4 w-4" />
        ) : (
          <ArrowDown className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
