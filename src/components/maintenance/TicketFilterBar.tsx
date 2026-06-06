import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Calendar as CalendarIcon,
  Plus,
  Download,
  Users,
  Settings,
  X,
  Filter
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { TicketFilters, TicketStatus, MaintenanceType } from '../../types/tickets';

// Custom hook for debouncing
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

interface TicketFilterBarProps {
  filters: TicketFilters;
  onFiltersChange: (filters: Partial<TicketFilters>) => void;
  onCreateTicket: () => void;
  onExport: () => void;
  onCheckAvailability: () => void;
  onOptimizeSchedule: () => void;
  loading?: boolean;
  className?: string;
  hasFilters?: boolean;
  onResetFilters?: () => void;
}

export default function TicketFilterBar({
  filters,
  onFiltersChange,
  onCreateTicket,
  onExport,
  onCheckAvailability,
  onOptimizeSchedule,
  loading = false,
  className
}: TicketFilterBarProps) {
  // Local state for search input (before debouncing)
  const [searchInput, setSearchInput] = useState(filters.searchTerm || '');
  const [startDate, setStartDate] = useState<Date | undefined>(
    filters.start_date ? new Date(filters.start_date) : undefined
  );
  const [endDate, setEndDate] = useState<Date | undefined>(
    filters.end_date ? new Date(filters.end_date) : undefined
  );
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync local state with prop changes (for external filter resets)
  useEffect(() => {
    setSearchInput(filters.searchTerm || '');
  }, [filters.searchTerm]);

  useEffect(() => {
    setStartDate(filters.start_date ? new Date(filters.start_date) : undefined);
  }, [filters.start_date]);

  useEffect(() => {
    setEndDate(filters.end_date ? new Date(filters.end_date) : undefined);
  }, [filters.end_date]);

  // Debounce search input
  const debouncedSearchTerm = useDebounce(searchInput, 300);

  // Update filters when debounced search term changes
  useEffect(() => {
    if (debouncedSearchTerm !== filters.searchTerm) {
      onFiltersChange({ searchTerm: debouncedSearchTerm || undefined });
    }
  }, [debouncedSearchTerm, filters.searchTerm, onFiltersChange]);

  // Handle search input change
  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  // Handle date range changes
  const handleStartDateChange = useCallback((date: Date | undefined) => {
    setStartDate(date);
    onFiltersChange({
      start_date: date ? date.toISOString().split('T')[0] : undefined
    });
  }, [onFiltersChange]);

  const handleEndDateChange = useCallback((date: Date | undefined) => {
    setEndDate(date);
    onFiltersChange({
      end_date: date ? date.toISOString().split('T')[0] : undefined
    });
  }, [onFiltersChange]);

  // Handle filter changes
  const handleStatusChange = useCallback((value: string) => {
    onFiltersChange({
      status: value === 'all' ? undefined : value as TicketStatus
    });
  }, [onFiltersChange]);

  const handleMaintenanceTypeChange = useCallback((value: string) => {
    onFiltersChange({
      maintenance_type: value === 'all' ? undefined : value as MaintenanceType
    });
  }, [onFiltersChange]);

  const handleProductIdChange = useCallback((value: string) => {
    onFiltersChange({
      product_id: value || undefined
    });
  }, [onFiltersChange]);

  const handleTechnicianChange = useCallback((value: string) => {
    onFiltersChange({
      technician: value || undefined
    });
  }, [onFiltersChange]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSearchInput('');
    setStartDate(undefined);
    setEndDate(undefined);
    onFiltersChange({
      searchTerm: undefined,
      start_date: undefined,
      end_date: undefined,
      status: undefined,
      maintenance_type: undefined,
      product_id: undefined,
      technician: undefined
    });
  }, [onFiltersChange]);

  // Count active filters
  const activeFiltersCount = [
    filters.searchTerm,
    filters.start_date,
    filters.end_date,
    filters.status,
    filters.maintenance_type,
    filters.product_id,
    filters.technician
  ].filter(Boolean).length;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Desktop Layout */}
      <div className="hidden lg:block">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search Input - searches by ticket ID only */}
          <div className="relative flex-1 min-w-[200px] max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by ticket ID..."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
              disabled={loading}
            />
          </div>

          {/* Date Range Picker */}
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'justify-start text-left font-normal',
                    !startDate && 'text-muted-foreground'
                  )}
                  disabled={loading}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, 'MMM dd') : 'Start date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={handleStartDateChange}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <span className="text-muted-foreground">to</span>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'justify-start text-left font-normal',
                    !endDate && 'text-muted-foreground'
                  )}
                  disabled={loading}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, 'MMM dd') : 'End date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={handleEndDateChange}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Status Filter */}
          <Select
            value={filters.status || 'all'}
            onValueChange={handleStatusChange}
            disabled={loading}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Scheduled">Scheduled</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          {/* Maintenance Type Filter */}
          <Select
            value={filters.maintenance_type || 'all'}
            onValueChange={handleMaintenanceTypeChange}
            disabled={loading}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Preventive">Preventive</SelectItem>
              <SelectItem value="Corrective">Corrective</SelectItem>
              <SelectItem value="Emergency">Emergency</SelectItem>
            </SelectContent>
          </Select>

          {/* Product ID Filter */}
          <Input
            placeholder="Product ID"
            value={filters.product_id || ''}
            onChange={(e) => handleProductIdChange(e.target.value)}
            className="w-[120px]"
            disabled={loading}
          />

          {/* Technician Filter */}
          <Input
            placeholder="Technician"
            value={filters.technician || ''}
            onChange={(e) => handleTechnicianChange(e.target.value)}
            className="w-[120px]"
            disabled={loading}
          />

          {/* Clear Filters */}
          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              disabled={loading}
              className="hover:bg-destructive/10 hover:text-destructive transition-colors"
            >
              <X className="mr-2 h-4 w-4" />
              Clear ({activeFiltersCount})
            </Button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 mt-4">
          <Button onClick={onCreateTicket} disabled={loading}>
            <Plus className="mr-2 h-4 w-4" />
            Create Ticket
          </Button>

          <Button variant="outline" onClick={onOptimizeSchedule} disabled={loading}>
            <Settings className="mr-2 h-4 w-4" />
            Optimize Schedule
          </Button>

          <Button variant="outline" onClick={onCheckAvailability} disabled={loading}>
            <Users className="mr-2 h-4 w-4" />
            Check Availability
          </Button>

          <Button variant="outline" onClick={onExport} disabled={loading}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden">
        {/* Search and Filter Toggle */}
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by ticket ID..."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
              disabled={loading}
            />
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            disabled={loading}
          >
            <Filter className="h-4 w-4" />
            {activeFiltersCount > 0 && (
              <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </div>

        {/* Mobile Filters (Collapsible) */}
        {showMobileFilters && (
          <div className="space-y-3 p-4 border rounded-lg bg-card">
            {/* Date Range */}
            <div className="grid grid-cols-2 gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={cn(
                      'justify-start text-left font-normal',
                      !startDate && 'text-muted-foreground'
                    )}
                    disabled={loading}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, 'MMM dd') : 'Start'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={handleStartDateChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={cn(
                      'justify-start text-left font-normal',
                      !endDate && 'text-muted-foreground'
                    )}
                    disabled={loading}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, 'MMM dd') : 'End'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={handleEndDateChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Status and Type Filters */}
            <div className="grid grid-cols-2 gap-2">
              <Select
                value={filters.status || 'all'}
                onValueChange={handleStatusChange}
                disabled={loading}
              >
                <SelectTrigger size="sm">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.maintenance_type || 'all'}
                onValueChange={handleMaintenanceTypeChange}
                disabled={loading}
              >
                <SelectTrigger size="sm">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Preventive">Preventive</SelectItem>
                  <SelectItem value="Corrective">Corrective</SelectItem>
                  <SelectItem value="Emergency">Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Product ID and Technician */}
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Product ID"
                value={filters.product_id || ''}
                onChange={(e) => handleProductIdChange(e.target.value)}
                size="sm"
                disabled={loading}
              />
              <Input
                placeholder="Technician"
                value={filters.technician || ''}
                onChange={(e) => handleTechnicianChange(e.target.value)}
                size="sm"
                disabled={loading}
              />
            </div>

            {/* Clear Filters */}
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="w-full hover:bg-destructive/10 hover:text-destructive transition-colors"
                disabled={loading}
              >
                <X className="mr-2 h-4 w-4" />
                Clear All Filters
              </Button>
            )}
          </div>
        )}

        {/* Mobile Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Button onClick={onCreateTicket} disabled={loading} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Create
          </Button>

          <Button variant="outline" onClick={onOptimizeSchedule} disabled={loading} size="sm">
            <Settings className="mr-2 h-4 w-4" />
            Optimize
          </Button>

          <Button variant="outline" onClick={onCheckAvailability} disabled={loading} size="sm">
            <Users className="mr-2 h-4 w-4" />
            Availability
          </Button>

          <Button variant="outline" onClick={onExport} disabled={loading} size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
    </div>
  );
}