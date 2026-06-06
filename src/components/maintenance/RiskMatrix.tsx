import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PriorityQueueItem } from '@/services/api/prioritization';

export interface RiskMatrixProps {
  items: PriorityQueueItem[];
}

type ProbabilityCategory = 'High' | 'Medium' | 'Low';
type ImpactCategory = 'High' | 'Medium' | 'Low';

function categorizeProbability(probability: number): ProbabilityCategory {
  if (probability >= 66) return 'High';
  if (probability >= 33) return 'Medium';
  return 'Low';
}

function getRiskGradient(
  probability: ProbabilityCategory,
  impact: ImpactCategory
): string {
  // High-High: Critical risk (red)
  if (probability === 'High' && impact === 'High') {
    return 'bg-gradient-to-br from-red-500 to-rose-600 text-white';
  }

  // High probability OR high impact (but not both): High risk (orange)
  if (probability === 'High' || impact === 'High') {
    return 'bg-gradient-to-br from-orange-400 to-amber-500 text-white';
  }

  // Low-Low: Minimal risk (green)
  if (probability === 'Low' && impact === 'Low') {
    return 'bg-gradient-to-br from-green-200 to-emerald-300 text-slate-800';
  }

  // Medium combinations: Moderate risk (yellow-green)
  return 'bg-gradient-to-br from-yellow-200 to-lime-300 text-slate-800';
}

function calculateRiskMatrix(items: PriorityQueueItem[]): Record<string, number> {
  const matrix: Record<string, number> = {};

  // Initialize all cells to 0
  const probabilities: ProbabilityCategory[] = ['High', 'Medium', 'Low'];
  const impacts: ImpactCategory[] = ['High', 'Medium', 'Low'];

  for (const prob of probabilities) {
    for (const impact of impacts) {
      matrix[`${prob}-${impact}`] = 0;
    }
  }

  // Count machines in each cell
  items.forEach((item) => {
    const probability = item.metrics?.probability ?? 0;
    const probCategory = categorizeProbability(probability);
    const impactCategory = (item.business_impact_level || 'Low') as ImpactCategory;

    const key = `${probCategory}-${impactCategory}`;
    matrix[key] = (matrix[key] || 0) + 1;
  });

  return matrix;
}

export function RiskMatrix({ items }: RiskMatrixProps) {
  const riskCounts = useMemo(() => calculateRiskMatrix(items), [items]);

  const probabilities: ProbabilityCategory[] = ['High', 'Medium', 'Low'];
  const impacts: ImpactCategory[] = ['Low', 'Medium', 'High'];

  return (
    <Card className="glass-card p-4 md:p-6">
      <CardHeader className="pb-3 md:pb-4 px-0">
        <CardTitle className="text-lg md:text-xl flex items-center gap-2">
          Risk Matrix
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
            </TooltipTrigger>
            <TooltipContent>
              Counts estimated by mapping probability (≥66% high, 33–65% medium, &lt;33% low) × business impact level.
            </TooltipContent>
          </Tooltip>
        </CardTitle>
      </CardHeader>

      <CardContent className="px-0">
        <div className="grid grid-cols-4 gap-2 md:gap-3 text-xs md:text-sm items-stretch overflow-x-auto">
          {/* Header row - empty cell + impact labels */}
          <div className="flex items-center justify-center" />
          {impacts.map((impact) => (
            <div
              key={`header-${impact}`}
              className="text-slate-600 font-semibold text-center flex items-center justify-center py-2 text-xs md:text-sm"
            >
              {impact}
            </div>
          ))}

          {/* Data rows - probability label + cells */}
          {probabilities.map((probability) => (
            <React.Fragment key={probability}>
              {/* Probability label */}
              <div className="flex items-center justify-center text-slate-600 font-semibold text-center text-xs md:text-sm px-1">
                {probability}
              </div>

              {/* Risk cells */}
              {impacts.map((impact) => {
                const count = riskCounts[`${probability}-${impact}`] || 0;
                const gradientClass = getRiskGradient(probability, impact);

                return (
                  <div
                    key={`${probability}-${impact}`}
                    className={cn(
                      'rounded-md flex items-center justify-center font-bold py-3 md:py-4 text-base md:text-lg min-h-[50px] md:min-h-[60px]',
                      'hover:shadow-md transition-shadow duration-200 touch-manipulation',
                      gradientClass
                    )}
                    data-testid={`risk-cell-${probability}-${impact}`}
                    data-probability={probability}
                    data-impact={impact}
                    data-count={count}
                  >
                    {count}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-4 border-t border-slate-200">
          <p className="text-xs md:text-sm text-slate-500 mb-2 font-semibold">Risk Level:</p>
          <div className="flex flex-wrap gap-2 md:gap-3 text-xs md:text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-red-500 to-rose-600" />
              <span className="text-slate-600">Critical</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-orange-400 to-amber-500" />
              <span className="text-slate-600">High</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-yellow-200 to-lime-300" />
              <span className="text-slate-600">Moderate</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-green-200 to-emerald-300" />
              <span className="text-slate-600">Low</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default RiskMatrix;
