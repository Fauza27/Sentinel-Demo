import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useRecommendations } from '@/hooks/useRecommendations';
import { RecommendationCard } from './RecommendationCard';

export function RecommendationsPanel() {
  const { immediate, today, thisWeek, isLoading, error, refetch } = useRecommendations();

  // Error state
  if (error) {
    return (
      <div className="glass-card p-6 rounded-lg">
        <div className="flex items-center gap-3 text-destructive">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Failed to load recommendations</p>
            <p className="text-sm text-muted-foreground mt-1">{error.message}</p>
          </div>
          <button
            onClick={refetch}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <RecommendationCard
          category="immediate"
          machines={[]}
          totalCost={0}
          totalDowntime={0}
          riskLevel="Loading"
          isLoading={true}
        />
        <RecommendationCard
          category="today"
          machines={[]}
          totalCost={0}
          totalDowntime={0}
          riskLevel="Loading"
          isLoading={true}
        />
        <RecommendationCard
          category="this_week"
          machines={[]}
          totalCost={0}
          totalDowntime={0}
          riskLevel="Loading"
          isLoading={true}
        />
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6"
      data-testid="recommendations-panel"
    >
      {/* Immediate Action Card */}
      <RecommendationCard
        category="immediate"
        machines={immediate?.machines || []}
        totalCost={immediate?.total_cost || 0}
        totalDowntime={immediate?.total_downtime || 0}
        riskLevel={immediate?.risk_level || 'Low'}
      />

      {/* Today Card */}
      <RecommendationCard
        category="today"
        machines={today?.machines || []}
        totalCost={today?.total_cost || 0}
        totalDowntime={today?.total_downtime || 0}
        riskLevel={today?.risk_level || 'Low'}
      />

      {/* This Week Card */}
      <RecommendationCard
        category="this_week"
        machines={thisWeek?.machines || []}
        totalCost={thisWeek?.total_cost || 0}
        totalDowntime={thisWeek?.total_downtime || 0}
        riskLevel={thisWeek?.risk_level || 'Low'}
      />
    </div>
  );
}

export default RecommendationsPanel;
