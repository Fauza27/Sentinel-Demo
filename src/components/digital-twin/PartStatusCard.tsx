import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PartStatusCardProps } from '@/types/digitalTwin';

function getStatusBadgeClass(status: string): string {
  switch (status) {
  case 'Critical':
    return 'bg-red-500/20 text-red-400 border-red-500/30';
  case 'Warning':
    return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
  case 'Info': // Caution
    return 'bg-[hsl(80,70%,54%)]/20 text-[hsl(80,70%,54%)] border-[hsl(80,70%,54%)]/30';
  default:
    return 'bg-green-500/20 text-green-400 border-green-500/30';
  }
}

function getStatusColor(status: string): string {
  switch (status) {
  case 'Critical': return '#ef4444';
  case 'Warning': return '#eab308';
  case 'Info': return '#f97316';
  case 'Normal':
  default: return '#22c55e';
  }
}

function formatSensorKey(key: string): string {
  const keyMap: Record<string, string> = {
    air_temperature_k: 'Air Temp',
    process_temperature_k: 'Proc Temp',
    rotational_speed_rpm: 'Speed',
    torque_nm: 'Torque',
    tool_wear_min: 'Tool Wear',
    max_tool_wear: 'Max Wear',
    power: 'Power'
  };

  if (keyMap[key]) return keyMap[key];

  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatSensorValue(key: string, value: number | undefined): string {
  if (value === undefined) return 'N/A';

  let unit = '';
  if (key.includes('temperature_k')) unit = 'K';
  else if (key.includes('rpm')) unit = ' RPM';
  else if (key.includes('nm')) unit = ' Nm';
  else if (key.includes('min') || key.includes('wear')) unit = ' min';
  else if (key === 'power') unit = ' kW';

  return `${value.toFixed(1)}${unit}`;
}

export function PartStatusCard({ part, isSelected, onClick }: PartStatusCardProps) {
  const statusColor = getStatusColor(part.status);
  const statusBadgeClass = getStatusBadgeClass(part.status);

  const sensorEntries = Object.entries(part.sensor_data).filter(
    ([, value]) => value !== undefined
  );

  return (
    <Card
      data-testid="part-status-card"
      className={cn(
        'cursor-pointer transition-all duration-200 glass-card',
        'hover:bg-accent/50',
        isSelected && 'ring-2 ring-primary bg-accent/30'
      )}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">
            {part.part_name}
          </CardTitle>
          <Badge className={cn('text-xs border', statusBadgeClass)}>
            {part.status === 'Info' ? 'Caution' : part.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-3">
        {/* Health Section */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">Health</span>
            <span
              className="text-xs font-medium"
              style={{ color: statusColor }}
            >
              {part.health_percentage.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, part.health_percentage))}%`,
                backgroundColor: statusColor
              }}
            />
          </div>
        </div>

        {sensorEntries.length > 0 && (
          <div>
            <span className="text-xs text-muted-foreground block mb-1">Sensor Data</span>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">
              {sensorEntries.map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between items-center text-xs"
                >
                  <span className="text-muted-foreground truncate mr-1">
                    {formatSensorKey(key)}
                  </span>
                  <span className="font-medium whitespace-nowrap">
                    {formatSensorValue(key, value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Issues List */}
        {part.issues.length > 0 && (
          <div>
            <span className="text-xs text-muted-foreground block mb-1">Issues</span>
            <ul className="space-y-1">
              {part.issues.map((issue, index) => (
                <li key={index} className="text-xs text-red-400 flex items-start gap-1">
                  <span className="text-red-500 mt-0.5">•</span>
                  <span className="line-clamp-2">{issue}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}