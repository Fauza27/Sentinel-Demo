import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';
import { getDistribution } from '@/services/api/prioritization';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface DistData {
  category: string;
  count: number;
  percentage: number;
  color: string;
  [key: string]: any;
}

export default function DistributionChart() {
  const [data, setData] = useState<DistData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getDistribution();
        // Ensure we use the distribution array from the API response
        setData(res?.data?.distribution || []);
      } catch (e: any) {
        setError(String(e));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // Loading state with skeleton
  if (loading) {
    return (
      <Card className="glass-card p-4 md:p-6 border-white/10">
        <CardHeader className="pb-3 md:pb-4 px-0">
          <CardTitle className="text-lg md:text-xl font-semibold text-slate-100">
            Priority Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <div className="h-64 flex items-center justify-center">
            <Skeleton className="w-full h-full rounded-lg" />
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className="glass-card p-4 md:p-6 border-white/10">
        <CardHeader className="pb-3 md:pb-4 px-0">
          <CardTitle className="text-lg md:text-xl font-semibold text-slate-100">
            Priority Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 h-64 flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-red-400 mb-2">Failed to load distribution data</p>
            <p className="text-xs text-slate-400">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <Card className="glass-card p-4 md:p-6 border-white/10">
        <CardHeader className="pb-3 md:pb-4 px-0">
          <CardTitle className="text-lg md:text-xl font-semibold text-slate-100">
            Priority Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 h-64 flex items-center justify-center">
          <p className="text-sm text-slate-400">No distribution data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card p-4 md:p-6 border-white/10 hover:shadow-lg transition-all duration-300">
      <CardHeader className="pb-3 md:pb-4 px-0">
        <CardTitle className="text-lg md:text-xl font-semibold text-slate-100">
          Priority Distribution
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={90}
              label={{ fontSize: 12, fill: '#e2e8f0' }}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => `${value} items`}
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#e2e8f0'
              }}
            />
            <Legend
              wrapperStyle={{ color: '#e2e8f0' }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Category breakdown list */}
        <div className="grid grid-cols-1 gap-2 mt-4 text-xs md:text-sm">
          {data.map((item) => (
            <div
              key={item.category}
              className="flex items-center justify-between p-2 md:p-3 rounded-lg border transition-all duration-200 hover:scale-[1.02]"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderColor: 'rgba(255, 255, 255, 0.1)'
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-semibold text-slate-200">{item.category}</span>
              </div>
              <span className="text-slate-300">
                {item.count} ({item.percentage.toFixed(1)}%)
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
