import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const MACHINE_TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'L', label: 'Low (L)' },
  { value: 'M', label: 'Medium (M)' },
  { value: 'H', label: 'High (H)' },
] as const;

const ALERT_LEVEL_OPTIONS = [
  { value: 'all', label: 'All Alerts' },
  { value: 'Normal', label: 'Normal' },
  { value: 'Info', label: 'Caution' },
  { value: 'Warning', label: 'Warning' },
  { value: 'Critical', label: 'Critical' },
  { value: 'Maintenance', label: 'Maintenance' },
] as const;

export function MachineFilters({ filters, onFilterChange }: { filters: any; onFilterChange: (filters: any) => void }) {
  const handleTypeChange = (value: string) => {
    const newType = value === 'all' ? null : [value];
    onFilterChange({
      ...filters,
      machineType: newType,
    });
  };

  const handleAlertLevelChange = (value: string) => {
    const newAlertLevel = value === 'all'
      ? null
      : [value];
    onFilterChange({
      ...filters,
      alertLevel: newAlertLevel,
    });
  };

  const currentTypeValue = filters.machineType?.[0] ?? 'all';
  const currentAlertValue = filters.alertLevel?.[0] ?? 'all';

  return (
    <div
      className="flex flex-wrap gap-3"
      data-testid="machine-filters"
    >
      <div className="flex flex-col gap-1">
        <label
          className="text-xs text-muted-foreground"
          htmlFor="machine-type-filter"
        >
          Machine Type
        </label>
        <Select
          value={currentTypeValue}
          onValueChange={handleTypeChange}
        >
          <SelectTrigger
            id="machine-type-filter"
            className="w-[140px]"
            data-testid="machine-type-filter"
          >
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            {MACHINE_TYPE_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                data-testid={`type-option-${option.value}`}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          className="text-xs text-muted-foreground"
          htmlFor="alert-level-filter"
        >
          Alert Level
        </label>
        <Select
          value={currentAlertValue}
          onValueChange={handleAlertLevelChange}
        >
          <SelectTrigger
            id="alert-level-filter"
            className="w-[140px]"
            data-testid="alert-level-filter"
          >
            <SelectValue placeholder="All Alerts" />
          </SelectTrigger>
          <SelectContent>
            {ALERT_LEVEL_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                data-testid={`alert-option-${option.value}`}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}