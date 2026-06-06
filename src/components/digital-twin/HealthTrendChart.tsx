import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { HealthTrendChartProps, TrendDataPoint } from '@/types/digitalTwin';

// Part colors for the chart lines
const PART_COLORS: Record<string, string> = {
  'Cooling System': '#1E88E5',
  'Motor & Power': '#D81B60',
  'Spindle & Tool': '#FB8C00',
  'Bearing System': '#43A047',
  'overall_health': '#a855f7',
};

// Format timestamp for X-axis display
function formatXAxis(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

//  Format timestamp for tooltip
function formatTooltipLabel(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Custom tooltip component
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
      <p className="text-sm text-muted-foreground mb-2">
        {formatTooltipLabel(label)}
      </p>
      {payload.map((entry: any, index: number) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-medium" style={{ color: entry.color }}>
            {entry.value.toFixed(1)}%
          </span>
        </div>
      ))}
    </div>
  );
}

// Transform timeline data to chart format
function transformDataForChart(data: TrendDataPoint[]): any[] {
  return data.map((point) => {
    const chartPoint: any = {
      timestamp: point.timestamp,
      'Overall Health': point.overall_health,
    };

    if (point.parts) {
      Object.entries(point.parts).forEach(([partName, health]) => {
        chartPoint[partName] = health;
      });
    }

    return chartPoint;
  });
}

// Get unique part names from data
function getPartNames(data: TrendDataPoint[]): string[] {
  const partNames = new Set<string>();
  data.forEach((point) => {
    if (point.parts) {
      Object.keys(point.parts).forEach((name) => partNames.add(name));
    }
  });
  return Array.from(partNames);
}

export function HealthTrendChart({
  data,
  height = 300,
  showLegend = true,
}: HealthTrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center bg-card/50 rounded-lg border border-border"
        style={{ height }}
      >
        <span className="text-muted-foreground">No trend data available</span>
      </div>
    );
  }

  const chartData = transformDataForChart(data);
  const partNames = getPartNames(data);
  const hasPartData = partNames.length > 0;

  return (
    <div className="w-full bg-card/50 backdrop-blur-sm rounded-lg border border-border p-4">
      <h3 className="text-sm font-medium text-foreground mb-4">Health Trend</h3>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(var(--border))"
            opacity={0.5}
          />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatXAxis}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[0, 100]}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && (
            <Legend
              wrapperStyle={{ paddingTop: '10px' }}
              formatter={(value) => (
                <span className="text-sm text-muted-foreground">{value}</span>
              )}
            />
          )}

          {/* Overall health line */}
          <Line
            type="monotone"
            dataKey="Overall Health"
            stroke={PART_COLORS['overall_health']}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2 }}
          />

          {/* Part health lines */}
          {hasPartData && partNames.map((partName) => (
            <Line
              key={partName}
              type="monotone"
              dataKey={partName}
              stroke={PART_COLORS[partName] || '#6b7280'}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 1 }}
              strokeDasharray="5 5"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default HealthTrendChart;
