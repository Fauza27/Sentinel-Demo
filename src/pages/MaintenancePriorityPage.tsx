import { useState, useCallback, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wrench, Filter, AlertCircle } from 'lucide-react';
import usePrioritization from '@/hooks/usePrioritization';
import { type PriorityQueueFilters } from '@/services/api/prioritization';
import {
  PriorityList,
  OverviewPanel,
  RecommendationsPanel,
  FilterControls,
  PriorityCardSkeleton,
  OverviewPanelSkeleton,
  EmptyState,
} from '@/components/maintenance';

export default function MaintenancePriorityPage() {
  const [page, setPage] = useState(1);
  const [minPriority, setMinPriority] = useState<number | null>(null);
  const [severityFilter, setSeverityFilter] = useState<'All' | 'Low' | 'Medium' | 'High' | 'Critical'>('All');
  const [urgencyFilter, setUrgencyFilter] = useState<'All' | 'IMMEDIATE' | 'TODAY' | 'THIS_WEEK' | 'LOW_PRIORITY'>('All');

  // Build API filters - sent to API for server-side filtering
  const apiFilters: PriorityQueueFilters | undefined = useMemo(() => {
    const filters: PriorityQueueFilters = {};
    if (minPriority !== null && minPriority > 0) {
      filters.minPriority = minPriority;
    }
    if (severityFilter !== 'All') {
      filters.severity = severityFilter;
    }
    if (urgencyFilter !== 'All') {
      // Convert to API format (THIS_WEEK -> THIS WEEK)
      filters.urgency = urgencyFilter.replace('_', ' ');
    }
    return Object.keys(filters).length > 0 ? filters : undefined;
  }, [minPriority, severityFilter, urgencyFilter]);

  const { tasks, loading, error, pagination, queueSummary } = usePrioritization(page, 8, apiFilters);

  // Reset to page 1 when filters change
  const handleMinPriorityChange = useCallback((value: number | null) => {
    setMinPriority(value);
    setPage(1);
  }, []);

  const handleSeverityFilterChange = useCallback((value: 'All' | 'Low' | 'Medium' | 'High' | 'Critical') => {
    setSeverityFilter(value);
    setPage(1);
  }, []);

  const handleUrgencyFilterChange = useCallback((value: 'All' | 'IMMEDIATE' | 'TODAY' | 'THIS_WEEK' | 'LOW_PRIORITY') => {
    setUrgencyFilter(value);
    setPage(1);
  }, []);

  const hasActiveFilters = minPriority !== null || severityFilter !== 'All' || urgencyFilter !== 'All';

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="max-w-full space-y-4 md:space-y-6">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent flex items-center gap-2 md:gap-3">
              Maintenance Prioritization
            </h1>
            <p className="text-sm md:text-base text-muted-foreground mt-2">
              Smart maintenance scheduling using predictive analytics, risk assessment and cost optimization.
            </p>
          </div>
        </header>

        <RecommendationsPanel />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <Card className="lg:col-span-2 glass-card p-4 md:p-6 hover:glow-border transition-all animate-fade-in">
            <CardHeader className="pb-3 md:pb-4 px-0">
              <CardTitle className="text-lg md:text-xl">Priority Queue</CardTitle>

              <div className="mt-4">
                <FilterControls
                  minPriority={minPriority}
                  onMinPriorityChange={handleMinPriorityChange}
                  severityFilter={severityFilter}
                  onSeverityFilterChange={handleSeverityFilterChange}
                  urgencyFilter={urgencyFilter}
                  onUrgencyFilterChange={handleUrgencyFilterChange}
                />
              </div>
            </CardHeader>

            <CardContent className="px-0">
              <div className="space-y-3">
                {loading ? (
                  <>
                    <PriorityCardSkeleton />
                    <PriorityCardSkeleton />
                    <PriorityCardSkeleton />
                  </>
                ) : error ? (
                  <EmptyState
                    icon={AlertCircle}
                    title="Failed to Load Maintenance Data"
                    description={`Unable to fetch maintenance priorities: ${error.message}. Please try again later.`}
                    action={{
                      label: 'Retry',
                      onClick: () => window.location.reload(),
                    }}
                  />
                ) : tasks.length === 0 ? (
                  hasActiveFilters ? (
                    <EmptyState
                      icon={Filter}
                      title="No Matching Results"
                      description="No machines match your current filter criteria. Try adjusting your filters."
                      action={{
                        label: 'Clear Filters',
                        onClick: () => {
                          handleMinPriorityChange(null);
                          handleSeverityFilterChange('All');
                          handleUrgencyFilterChange('All');
                        },
                      }}
                    />
                  ) : (
                    <EmptyState
                      icon={Wrench}
                      title="No Maintenance Required"
                      description="Great news! All machines are operating normally with no maintenance required at this time."
                    />
                  )
                ) : (
                  <>
                    <PriorityList items={tasks} />

                    {pagination && pagination.total_pages > 1 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 md:p-4 glass-card rounded-lg transition-opacity duration-200">
                        <span className="text-xs md:text-sm text-muted-foreground text-center sm:text-left">
                          Page {pagination.current_page} of {pagination.total_pages} ({pagination.total_items} total)
                        </span>
                        <div className="flex gap-2 w-full sm:w-auto">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(Math.max(1, page - 1))}
                            disabled={page === 1 || loading}
                            className="text-xs md:text-sm h-10 md:h-9 min-w-[44px] flex-1 sm:flex-initial relative touch-manipulation"
                          >
                            {loading && page > 1 && (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <span className="animate-spin">⏳</span>
                              </span>
                            )}
                            <span className={loading && page > 1 ? 'invisible' : ''}>Previous</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(page + 1)}
                            disabled={page >= (pagination.total_pages || 1) || loading}
                            className="text-xs md:text-sm h-10 md:h-9 min-w-[44px] flex-1 sm:flex-initial relative touch-manipulation"
                          >
                            {loading && page < (pagination.total_pages || 1) && (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <span className="animate-spin">⏳</span>
                              </span>
                            )}
                            <span className={loading && page < (pagination.total_pages || 1) ? 'invisible' : ''}>Next</span>
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <aside className="space-y-4 md:space-y-6">
            {loading ? (
              <OverviewPanelSkeleton />
            ) : (
              <OverviewPanel items={tasks} totalQueueSummary={queueSummary ?? undefined} />
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
