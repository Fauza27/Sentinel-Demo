import React from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw } from 'lucide-react';
import { formatCurrencyIDR } from '@/hooks/useTicketAnalytics';
import type { TicketAnalytics } from '@/types/tickets';

interface TicketAnalyticsViewProps {
  analytics: TicketAnalytics | null;
  loading: boolean;
  error: string | null;
  period: 'month' | 'quarter' | 'year';
  onPeriodChange: (period: 'month' | 'quarter' | 'year') => void;
  monthlyTrendData?: any[];
  typeDistributionData?: any[];
  costTrendData?: any[];
  technicianPerformanceData?: any[];
  totalTicketsInPeriod?: number;
  totalCostInPeriod?: number;
  averageTicketsPerMonth?: number;
  topPerformingTechnician?: string | null;
  mostCommonMaintenanceType?: string | null;
  onRetry?: () => void;
}

export default function TicketAnalyticsView({
  analytics,
  loading,
  error,
  period,
  onPeriodChange,
  costTrendData = [],
  totalTicketsInPeriod = 0,
  totalCostInPeriod = 0,
  mostCommonMaintenanceType = null,
  onRetry
}: TicketAnalyticsViewProps) {
  // Compute chart data from analytics if not provided via props
  const topFailingMachinesChartData = React.useMemo(() => {
    if (!analytics?.top_failing_machines) return [];
    return analytics.top_failing_machines.map((machine) => ({
      name: machine.product_id,
      type: machine.type,
      failures: machine.failure_count,
      cost: machine.total_cost,
      downtime: machine.total_downtime,
      formattedCost: formatCurrencyIDR(machine.total_cost)
    }));
  }, [analytics]);

  const failureTypeDistributionChartData = React.useMemo(() => {
    if (!analytics?.cost_by_failure_type) return [];
    const FAILURE_TYPE_COLORS: Record<string, string> = {
      'No Failure': '#22c55e',
      'Tool Wear Failure': '#f59e0b',
      'Heat Dissipation Failure': '#ef4444',
      'Power Failure': '#8b5cf6',
      'Random Failures': '#6b7280',
      'Overstrain Failure': '#3b82f6',
    };
    return analytics.cost_by_failure_type.map((item) => ({
      name: item.failure_type,
      value: item.ticket_count,
      percentage: item.percentage,
      totalCost: item.total_cost,
      color: FAILURE_TYPE_COLORS[item.failure_type] || '#94a3b8'
    }));
  }, [analytics]);

  const mtbfByTypeChartData = React.useMemo(() => {
    if (!analytics?.mtbf_by_type) return [];
    return analytics.mtbf_by_type.map((item) => ({
      name: item.machine_type,
      mtbf: item.mtbf_hours,
      avgDowntime: item.avg_downtime,
      failures: item.failure_count
    }));
  }, [analytics]);

  const computedCostTrendData = React.useMemo(() => {
    if (costTrendData && costTrendData.length > 0) return costTrendData;
    if (!analytics?.cost_trend_by_month) return [];
    return analytics.cost_trend_by_month.map((item) => ({
      month: item.month,
      totalCost: item.total_cost,
      ticketCount: item.ticket_count,
      formattedCost: formatCurrencyIDR(item.total_cost)
    }));
  }, [analytics, costTrendData]);

  // Use props or compute from analytics
  const displayTotalTickets = totalTicketsInPeriod || (analytics?.cost_trend_by_month?.reduce((sum, item) => sum + item.ticket_count, 0) ?? 0);
  const displayTotalCost = totalCostInPeriod || (analytics?.cost_trend_by_month?.reduce((sum, item) => sum + item.total_cost, 0) ?? 0);
  const displayMostCommonFailure = mostCommonMaintenanceType || (analytics?.cost_by_failure_type?.length ?
    analytics.cost_by_failure_type.reduce((prev, current) =>
      current.ticket_count > prev.ticket_count ? current : prev
    ).failure_type : null);


  // Loading state
  if (loading) {
    return (
      <div className="space-y-6" data-testid="analytics-loading">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-100">Analytics</h2>
          <Skeleton className="w-32 h-10" />
        </div>

        {/* Summary cards skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="glass-card border-white/10">
              <CardContent className="p-6">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="glass-card border-white/10">
              <CardHeader>
                <Skeleton className="h-6 w-40" />
              </CardHeader>
              <CardContent>
                <Skeleton className="w-full h-64" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6" data-testid="analytics-error">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-100">Analytics</h2>
          <Select value={period} onValueChange={onPeriodChange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="quarter">Quarter</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="glass-card border-white/10">
          <CardContent className="p-6 text-center">
            <p className="text-red-400 mb-2">Failed to load analytics data</p>
            <p className="text-sm text-slate-400 mb-4">{error}</p>
            {onRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="gap-2"
                data-testid="analytics-retry-button"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Empty state
  if (!analytics) {
    return (
      <div className="space-y-6" data-testid="analytics-empty">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-100">Analytics</h2>
          <Select value={period} onValueChange={onPeriodChange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="quarter">Quarter</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="glass-card border-white/10">
          <CardContent className="p-6 text-center">
            <p className="text-slate-400">No analytics data available for the selected period</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="analytics-content">
      {/* Header with period selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-100">Analytics</h2>
        <Select value={period} onValueChange={onPeriodChange}>
          <SelectTrigger className="w-32 bg-slate-800/50 border-white/10 text-slate-100">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="month">Month</SelectItem>
            <SelectItem value="quarter">Quarter</SelectItem>
            <SelectItem value="year">Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card border-white/10">
          <CardContent className="p-6">
            <p className="text-sm text-slate-400 mb-1">🎫 Total Tickets</p>
            <p className="text-2xl font-bold text-slate-100">{displayTotalTickets.toLocaleString()}</p>
            <p className="text-xs text-slate-500">Maintenance requests created</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/10">
          <CardContent className="p-6">
            <p className="text-sm text-slate-400 mb-1">💰 Total Spent</p>
            <p className="text-2xl font-bold text-slate-100">
              {formatCurrencyIDR(displayTotalCost)}
            </p>
            <p className="text-xs text-slate-500">Maintenance costs</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/10">
          <CardContent className="p-6">
            <p className="text-sm text-slate-400 mb-1">⚠️ Most Common Issue</p>
            <p className="text-lg font-bold text-slate-100 truncate">{displayMostCommonFailure || 'N/A'}</p>
            <p className="text-xs text-slate-500">Focus area for prevention</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Failing Machines Chart */}
        <TopFailingMachinesChart data={topFailingMachinesChartData} />

        {/* Failure Type Distribution Chart */}
        <FailureTypeDistributionChart data={failureTypeDistributionChartData} />

        {/* Cost Trend Chart */}
        <CostTrendChart data={computedCostTrendData} />

        {/* MTBF by Type Chart */}
        <MTBFByTypeChart data={mtbfByTypeChartData} />
      </div>
    </div>
  );
}


function TopFailingMachinesChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <Card className="glass-card border-white/10">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-100">Machines Needing Attention</CardTitle>
          <p className="text-xs text-slate-400 mt-1">Machines with the most failures</p>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-sm text-slate-400">No machine failure data available</p>
        </CardContent>
      </Card>
    );
  }

  // Take top 10 machines
  const topMachines = data.slice(0, 10);

  return (
    <Card className="glass-card border-white/10 hover:shadow-lg transition-all duration-300">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-100">Machines Needing Attention</CardTitle>
        <p className="text-xs text-slate-400 mt-1">
          These machines have the most failures - consider prioritizing maintenance
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={topMachines}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis
              type="number"
              stroke="#94a3b8"
              fontSize={11}
              tick={{ fill: '#94a3b8' }}
            />
            <YAxis
              type="category"
              dataKey="name"
              stroke="#94a3b8"
              fontSize={11}
              tick={{ fill: '#e2e8f0' }}
              width={70}
            />
            <Tooltip
              formatter={(value, name) => {
                if (name === 'failures') return [`${value} failures`, 'Failure Count'];
                if (name === 'cost') return [formatCurrencyIDR(value as number), 'Total Cost'];
                if (name === 'downtime') return [`${(value as number).toFixed(1)}h`, 'Downtime'];
                return [value, name];
              }}
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #475569',
                borderRadius: '8px',
                color: '#f1f5f9',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
              }}
              labelStyle={{ color: '#f1f5f9', fontWeight: 'bold' }}
              itemStyle={{ color: '#e2e8f0' }}
            />
            <Legend wrapperStyle={{ color: '#e2e8f0' }} />
            <Bar
              dataKey="failures"
              fill="#ef4444"
              radius={[0, 4, 4, 0]}
              name="Failures"
            />
          </BarChart>
        </ResponsiveContainer>

        {/* Machine details list */}
        <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
          {topMachines.map((machine) => (
            <div
              key={machine.name}
              className="flex items-center justify-between p-2 rounded-lg text-sm border"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                borderColor: 'rgba(255, 255, 255, 0.08)'
              }}
            >
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs rounded bg-slate-700 text-slate-300">{machine.type}</span>
                <span className="font-medium text-slate-200">{machine.name}</span>
              </div>
              <div className="flex gap-3 text-xs text-slate-400">
                <span className="text-red-400">{machine.failures} failures</span>
                <span>{machine.formattedCost}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}


function FailureTypeDistributionChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <Card className="glass-card border-white/10">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-100">What&apos;s Causing Failures?</CardTitle>
          <p className="text-xs text-slate-400 mt-1">Breakdown of failure types</p>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-sm text-slate-400">No failure type data available</p>
        </CardContent>
      </Card>
    );
  }

  // Custom label renderer to prevent text stacking
  const renderCustomLabel = ({ cx, cy, midAngle, outerRadius, percent, name }: { cx: number; cy: number; midAngle: number; outerRadius: number; percent: number; name: string }) => {
    // Only show label if percentage is significant (> 5%)
    if (percent < 0.05) return null;

    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 25;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    // Truncate long names
    const displayName = name.length > 12 ? `${name.substring(0, 10)  }...` : name;

    return (
      <text
        x={x}
        y={y}
        fill="#e2e8f0"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontSize={11}
      >
        {`${displayName} ${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card className="glass-card border-white/10 hover:shadow-lg transition-all duration-300">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-100">What&apos;s Causing Failures?</CardTitle>
        <p className="text-xs text-slate-400 mt-1">
          Understand the root causes to prevent future issues
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={renderCustomLabel}
              labelLine={{ stroke: '#64748b', strokeWidth: 1 }}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color || '#6b7280'}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name, props) => {
                const item = props.payload;
                return [
                  <span key="value">
                    {value} tickets ({item.percentage.toFixed(1)}%)
                    <br />
                    Cost: {formatCurrencyIDR(item.totalCost)}
                  </span>,
                  name
                ];
              }}
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #475569',
                borderRadius: '8px',
                color: '#f1f5f9',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
              }}
              labelStyle={{ color: '#f1f5f9', fontWeight: 'bold' }}
              itemStyle={{ color: '#e2e8f0' }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Failure type breakdown list */}
        <div className="grid grid-cols-1 gap-2 mt-4 text-sm max-h-40 overflow-y-auto">
          {data.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between p-2 rounded-lg border"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                borderColor: 'rgba(255, 255, 255, 0.08)'
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color || '#6b7280' }}
                />
                <span className="font-medium text-slate-200 truncate max-w-[140px]">{item.name}</span>
              </div>
              <span className="text-slate-300 text-xs whitespace-nowrap">
                {item.value} ({item.percentage.toFixed(1)}%)
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}


function CostTrendChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <Card className="glass-card border-white/10">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-100">Monthly Spending & Tickets</CardTitle>
          <p className="text-xs text-slate-400 mt-1">Track maintenance costs over time</p>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-sm text-slate-400">No cost trend data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-white/10 hover:shadow-lg transition-all duration-300">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-100">Monthly Spending & Tickets</CardTitle>
        <p className="text-xs text-slate-400 mt-1">
          Purple = maintenance costs, Cyan = number of tickets
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis
              dataKey="month"
              stroke="#94a3b8"
              fontSize={11}
              tick={{ fill: '#e2e8f0' }}
            />
            <YAxis
              yAxisId="cost"
              orientation="left"
              stroke="#94a3b8"
              fontSize={10}
              tick={{ fill: '#94a3b8' }}
              tickFormatter={(value) =>
                new Intl.NumberFormat('id-ID', {
                  notation: 'compact',
                  compactDisplay: 'short'
                }).format(value)
              }
            />
            <YAxis
              yAxisId="tickets"
              orientation="right"
              stroke="#94a3b8"
              fontSize={10}
              tick={{ fill: '#94a3b8' }}
            />
            <Tooltip
              formatter={(value, name) => {
                if (name === 'totalCost') return [formatCurrencyIDR(value as number), 'Total Cost'];
                if (name === 'ticketCount') return [`${value} tickets`, 'Ticket Count'];
                return [value, name];
              }}
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #475569',
                borderRadius: '8px',
                color: '#f1f5f9',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
              }}
              labelStyle={{ color: '#f1f5f9', fontWeight: 'bold' }}
              itemStyle={{ color: '#e2e8f0' }}
            />
            <Legend wrapperStyle={{ color: '#e2e8f0' }} />
            <Bar
              yAxisId="cost"
              dataKey="totalCost"
              fill="#8b5cf6"
              radius={[4, 4, 0, 0]}
              name="Total Cost"
            />
            <Bar
              yAxisId="tickets"
              dataKey="ticketCount"
              fill="#06b6d4"
              radius={[4, 4, 0, 0]}
              name="Tickets"
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}


function MTBFByTypeChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <Card className="glass-card border-white/10">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-100">Machine Reliability</CardTitle>
          <p className="text-xs text-slate-400 mt-1">Average time between failures by machine quality</p>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-sm text-slate-400">No reliability data available</p>
        </CardContent>
      </Card>
    );
  }

  // Map machine type codes to readable names
  const machineTypeNames: Record<string, string> = {
    'H': 'High Quality',
    'M': 'Medium Quality',
    'L': 'Low Quality'
  };

  const formattedData = data.map((item) => ({
    ...item,
    displayName: machineTypeNames[item.name] || item.name
  }));

  return (
    <Card className="glass-card border-white/10 hover:shadow-lg transition-all duration-300">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-100">Machine Reliability</CardTitle>
        <p className="text-xs text-slate-400 mt-1">
          Higher bars = more reliable machines (longer time between failures)
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis
              dataKey="displayName"
              stroke="#94a3b8"
              fontSize={11}
              tick={{ fill: '#e2e8f0' }}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={10}
              tick={{ fill: '#94a3b8' }}
              tickFormatter={(value) => `${value}h`}
              label={{ value: 'Hours', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 10 }}
            />
            <Tooltip
              formatter={(value, name) => {
                if (name === 'reliability') return [`${(value as number).toFixed(1)} hours`, 'Time Between Failures'];
                if (name === 'avgRepairTime') return [`${(value as number).toFixed(1)} hours`, 'Avg Repair Time'];
                if (name === 'failures') return [`${value} failures`, 'Total Failures'];
                return [value, name];
              }}
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #475569',
                borderRadius: '8px',
                color: '#f1f5f9',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
              }}
              labelStyle={{ color: '#f1f5f9', fontWeight: 'bold' }}
              itemStyle={{ color: '#e2e8f0' }}
            />
            <Legend wrapperStyle={{ color: '#e2e8f0' }} />
            <Bar
              dataKey="mtbf"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
              name="Time Between Failures"
            />
            <Bar
              dataKey="avgDowntime"
              fill="#f59e0b"
              radius={[4, 4, 0, 0]}
              name="Avg Repair Time"
            />
          </BarChart>
        </ResponsiveContainer>

        {/* Reliability details list with explanations */}
        <div className="mt-4 space-y-2">
          {formattedData.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between p-2 rounded-lg text-sm border"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                borderColor: 'rgba(255, 255, 255, 0.08)'
              }}
            >
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs rounded bg-slate-700 text-slate-300">{item.name}</span>
                <span className="font-medium text-slate-200">{item.displayName}</span>
              </div>
              <div className="flex gap-3 text-xs text-slate-400">
                <span className="text-green-400" title="Average hours between failures - higher is better">
                  ⏱️ {item.mtbf.toFixed(1)}h between failures
                </span>
                <span className="text-amber-400" title="Average time to repair">
                  🔧 {item.avgDowntime.toFixed(1)}h to repair
                </span>
                <span title="Total number of failures">
                  ⚠️ {item.failures} failures
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
