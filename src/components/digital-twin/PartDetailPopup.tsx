import React from 'react';
import { X, Activity, AlertTriangle, CheckCircle, Thermometer, Zap, Gauge } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { PartDetail, PopupPosition } from '@/services/digitalTwinService';

interface PartDetailPopupProps {
  part: PartDetail | null;
  position: PopupPosition;
  onClose: () => void;
  isVisible: boolean;
}

function getStatusColor(status: string) {
  switch (status) {
  case 'Critical': return '#ef4444';
  case 'Warning': return '#eab308';
  case 'Info': return '#f97316';
  default: return '#22c55e';
  }
}

function getStatusBadgeClass(status: string) {
  switch (status) {
  case 'Critical': return 'bg-red-500/20 text-red-500 border-red-500/30';
  case 'Warning': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
  case 'Info': return 'bg-[hsl(24,95%,53%)]/20 text-[hsl(24,95%,53%)] border-[hsl(24,95%,53%)]/30';
  default: return 'bg-green-500/20 text-green-500 border-green-500/30';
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
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatSensorValue(key: string, value: number): string {
  let unit = '';
  if (key.includes('temperature_k')) unit = 'K';
  else if (key.includes('rpm')) unit = ' RPM';
  else if (key.includes('nm')) unit = ' Nm';
  else if (key.includes('min') || key.includes('wear')) unit = ' min';
  else if (key === 'power') unit = ' kW';
  return `${value.toFixed(1)}${unit}`;
}

function getSensorIcon(key: string) {
  if (key.includes('temperature')) return <Thermometer className="w-4 h-4 text-blue-400" />;
  if (key.includes('power')) return <Zap className="w-4 h-4 text-yellow-400" />;
  if (key.includes('speed') || key.includes('rpm')) return <Activity className="w-4 h-4 text-green-400" />;
  return <Gauge className="w-4 h-4 text-slate-400" />;
}

// --- MAIN COMPONENT ---

export function PartDetailPopup({ part, position, onClose, isVisible }: PartDetailPopupProps) {
  if (!isVisible || !part) return null;

  const statusColor = getStatusColor(part.status);
  const badgeClass = getStatusBadgeClass(part.status);
  const sensorEntries = part.sensor_data ? Object.entries(part.sensor_data) : [];

  return (
    <div
      className="fixed z-50 animate-in fade-in zoom-in-95 duration-200"
      style={{
        top: position.y,
        left: position.x,
        maxWidth: '90vw',
        width: '350px'
      }}
    >
      <Card className="shadow-2xl border-border/50 backdrop-blur-xl bg-card/95">
        {/* HEADER */}
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/30">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold">{part.part_name}</CardTitle>
            <Badge className={cn('text-xs border', badgeClass)}>
              {part.status === 'Info' ? 'Caution' : part.status}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full hover:bg-destructive/20 hover:text-destructive -mr-2"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-6 pt-4">
          {/* HEALTH INDICATOR */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground font-medium">Component Health</span>
              <span className="font-bold" style={{ color: statusColor }}>
                {part.health_percentage.toFixed(1)}%
              </span>
            </div>
            <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${part.health_percentage}%`,
                  backgroundColor: statusColor
                }}
              />
            </div>
          </div>

          <ScrollArea className="h-[250px] pr-4">
            <div className="space-y-6">
              {/* SENSOR DATA */}
              {sensorEntries.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-bold flex items-center gap-2">
                    <Activity className="w-3 h-3" /> Real-time Metrics
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {sensorEntries.map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between p-2 rounded-lg bg-muted/40 border border-border/50 hover:bg-muted/60 transition-colors">
                        <div className="flex items-center gap-2">
                          {getSensorIcon(key)}
                          <span className="text-sm text-foreground/80 font-medium">
                            {formatSensorKey(key)}
                          </span>
                        </div>
                        <span className="text-sm font-mono font-bold bg-background/50 px-2 py-0.5 rounded text-foreground">
                          {formatSensorValue(key, value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ISSUES / ANOMALIES */}
              {part.issues && part.issues.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-bold flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3 text-red-500" /> Detected Issues
                  </h4>
                  <ul className="space-y-2">
                    {part.issues.map((issue, idx) => (
                      <li key={idx} className="flex gap-2 text-sm p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                /* EMPTY STATE ISSUES */
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-500 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  No issues detected. System normal.
                </div>
              )}

            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}