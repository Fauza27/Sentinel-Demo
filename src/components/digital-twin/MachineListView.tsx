import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { MachineFilters } from './MachineFilters';
import { MachineSortOptions } from './MachineSortOptions';
import { MachineGrid } from './MachineGrid';
import { MachineSearch } from './MachineSearch';
import { Button } from '@/components/ui/button';
import type {
  MachineListItem,
  MachineFilterState,
  SortByOption,
  SortOrderOption
} from '@/types/digitalTwin';

export interface MachineListViewProps {
  machines: MachineListItem[];
  totalMachines: number;
  filteredCount: number;
  isLoading: boolean;
  filters: MachineFilterState;
  sortBy: SortByOption;
  sortOrder: SortOrderOption;

  currentPage: number;
  itemsPerPage?: number;
  onPageChange: (page: number) => void;

  onFilterChange: (filters: MachineFilterState) => void;
  onSortChange: (sortBy: SortByOption, sortOrder: SortOrderOption) => void;
  onMachineClick: (productId: string) => void;
}

export function MachineListView({
  machines,
  totalMachines,
  filteredCount,
  isLoading,
  filters,
  sortBy,
  sortOrder,

  currentPage,
  itemsPerPage = 8,
  onPageChange,

  onFilterChange,
  onSortChange,
  onMachineClick,
}: MachineListViewProps) {

  const totalPages = Math.ceil(filteredCount / itemsPerPage);

  const handleSearchChange = (query: string) => {
    onFilterChange({
      ...filters,
      searchQuery: query
    });
    onPageChange(1);
  };

  return (
    <div
      className="space-y-6"
      data-testid="machine-list-view"
    >
      {/* Header with title and count */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className='text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent'>
            Machines
          </h1>
          <p className='text-muted-foreground mt-2'>Monitor real-time machine health and performance</p>
        </div>

        {/* Machine count info */}
        <div
          className="text-sm text-muted-foreground"
          data-testid="machine-count"
        >
          {isLoading ? (
            <span>Loading machines...</span>
          ) : (
            <span>
              Showing <span className="font-medium text-foreground">{machines.length}</span>
              {' '}of <span className="font-medium text-foreground">{filteredCount}</span> results
              {filteredCount !== totalMachines && (
                <span className="text-xs ml-1 opacity-70">(from {totalMachines} total)</span>
              )}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center w-full sm:w-auto">
          <MachineSearch
            value={filters.searchQuery || ''}
            onChange={handleSearchChange}
          />
          <MachineFilters
            filters={filters}
            onFilterChange={(newFilters) => {
              onFilterChange(newFilters);
              onPageChange(1);
            }}
          />
        </div>

        {/* Sort Options */}
        <MachineSortOptions
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={onSortChange}
        />
      </div>

      {/* Machine Grid */}
      <div className="min-h-[400px]">
        <MachineGrid
          machines={machines}
          onMachineClick={onMachineClick}
          isLoading={isLoading}
        />
      </div>

      {/* PAGINATION CONTROLS*/}
      {!isLoading && filteredCount > 0 && (
        <div className="flex items-center justify-between border-t border-border/40 pt-4 mt-6">

          <div className="flex-1 flex justify-between sm:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>

          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Showing page <span className="font-medium text-foreground">{currentPage}</span> of{' '}
                <span className="font-medium text-foreground">{totalPages}</span>
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => onPageChange(1)}
                disabled={currentPage === 1}
              >
                <span className="sr-only">Go to first page</span>
                <ChevronsLeft className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <span className="sr-only">Go to previous page</span>
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="flex items-center justify-center px-4 text-sm font-medium">
                 Page {currentPage}
              </div>

              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <span className="sr-only">Go to next page</span>
                <ChevronRight className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => onPageChange(totalPages)}
                disabled={currentPage === totalPages}
              >
                <span className="sr-only">Go to last page</span>
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MachineListView;