import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';

interface FilterControlsProps {
  minPriority: number | null;
  onMinPriorityChange: (value: number | null) => void;
  severityFilter: 'All' | 'Low' | 'Medium' | 'High' | 'Critical';
  onSeverityFilterChange: (filter: 'All' | 'Low' | 'Medium' | 'High' | 'Critical') => void;
  urgencyFilter: 'All' | 'IMMEDIATE' | 'TODAY' | 'THIS_WEEK' | 'LOW_PRIORITY';
  onUrgencyFilterChange: (filter: 'All' | 'IMMEDIATE' | 'TODAY' | 'THIS_WEEK' | 'LOW_PRIORITY') => void;
}

export default function FilterControls({
  minPriority,
  onMinPriorityChange,
  severityFilter,
  onSeverityFilterChange,
  urgencyFilter,
  onUrgencyFilterChange,
}: FilterControlsProps) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm"
      data-testid="filter-controls"
    >
      {/* Min Priority Filter - Server-side filtering */}
      <Input
        type="number"
        placeholder="Min Priority Score"
        value={minPriority ?? ''}
        onChange={(e) => {
          const val = e.target.value;
          onMinPriorityChange(val ? Number(val) : null);
        }}
        min={0}
        max={100}
        className="text-sm md:text-base glass-card w-full h-11 md:h-10 touch-manipulation"
        data-testid="min-priority-filter"
      />

      {/* Severity Filter - Server-side filtering */}
      <Select
        value={severityFilter}
        onValueChange={(v) => onSeverityFilterChange(v as 'All' | 'Low' | 'Medium' | 'High' | 'Critical')}
      >
        <SelectTrigger
          className="text-sm md:text-base glass-card w-full h-11 md:h-10 touch-manipulation"
          data-testid="severity-filter"
        >
          <SelectValue placeholder="Filter Severity" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Severities</SelectItem>
          <SelectItem value="Critical">Critical</SelectItem>
          <SelectItem value="High">High</SelectItem>
          <SelectItem value="Medium">Medium</SelectItem>
          <SelectItem value="Low">Low</SelectItem>
        </SelectContent>
      </Select>

      {/* Urgency Filter - Server-side filtering */}
      <Select
        value={urgencyFilter}
        onValueChange={(v) => onUrgencyFilterChange(v as 'All' | 'IMMEDIATE' | 'TODAY' | 'THIS_WEEK' | 'LOW_PRIORITY')}
      >
        <SelectTrigger
          className="text-sm md:text-base glass-card w-full h-11 md:h-10 touch-manipulation"
          data-testid="urgency-filter"
        >
          <SelectValue placeholder="Filter Urgency" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Urgencies</SelectItem>
          <SelectItem value="IMMEDIATE">Immediate</SelectItem>
          <SelectItem value="TODAY">Today</SelectItem>
          <SelectItem value="THIS_WEEK">This Week</SelectItem>
          <SelectItem value="LOW_PRIORITY">Low Priority</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
