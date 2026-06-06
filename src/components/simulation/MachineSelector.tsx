import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';

interface Machine {
  id: string;
  name: string;
  type: string;
  status: string;
  health_score: number;
}

interface MachineSelectorProps {
  value: string;
  onChange: (value: string) => void;
  machines?: Machine[];
  isLoading?: boolean;
}

const defaultMachines: Machine[] = [
  { id: 'L001', name: 'L001', type: 'L', status: 'Running', health_score: 0.85 },
  { id: 'M002', name: 'M002', type: 'M', status: 'Warning', health_score: 0.65 },
  { id: 'H003', name: 'H003', type: 'H', status: 'Critical', health_score: 0.35 },
  { id: 'L004', name: 'L004', type: 'L', status: 'Running', health_score: 0.92 },
  { id: 'M005', name: 'M005', type: 'M', status: 'Maintenance', health_score: 0.78 },
];

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
  case 'critical':
    return 'bg-red-500/20 text-red-500 border-red-500/30';
  case 'warning':
    return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
  case 'info':
    return 'bg-[hsl(80,70%,54%)]/20 text-[hsl(80,70%,54%)] border-[hsl(80,70%,54%)]/30';
  case 'maintenance':
    return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
  default:
    return 'bg-green-500/20 text-green-500 border-green-500/30';
  }
};

const getStatusLabel = (status: string) => {
  if (status === 'Info') return 'Caution';
  return status;
};

const getHealthColor = (score: number) => {
  if (score >= 0.8) return 'text-green-500';
  if (score >= 0.7) return 'text-[hsl(80,70%,54%)]';
  if (score >= 0.5) return 'text-yellow-500';
  return 'text-red-500';
};

export const MachineSelector: React.FC<MachineSelectorProps> = ({
  value,
  onChange,
  machines = defaultMachines,
  isLoading = false,
}) => {
  const selectedMachine = machines.find((m) => m.id === value);

  return (
    <div className="space-y-2">
      <Label htmlFor="machine" className="flex items-center gap-2">
        <Activity className="h-4 w-4" />
        Select Machine
      </Label>
      <Select value={value} onValueChange={onChange} disabled={isLoading}>
        <SelectTrigger className="h-auto min-h-[2.5rem] w-full">
          <SelectValue placeholder={isLoading ? '' : 'Choose a machine to simulate'}>
            {isLoading ? (
              <div className="flex flex-col items-start w-full py-1">
                <div className="h-4 w-32 bg-gray-300 rounded animate-pulse mb-1"></div>
                <div className="flex items-center gap-2">
                  <div className="h-5 w-12 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-5 w-16 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
                </div>
              </div>
            ) : selectedMachine ? (
              <div className="flex flex-col items-start w-full py-1">
                <div className="font-medium text-sm">{selectedMachine.name}</div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs px-1 py-0">
                    Type {selectedMachine.type}
                  </Badge>
                  <Badge className={`text-xs px-1 py-0 ${getStatusColor(selectedMachine.status)}`}>
                    {getStatusLabel(selectedMachine.status)}
                  </Badge>
                  <span className={`text-xs font-medium ${getHealthColor(selectedMachine.health_score)}`}>
                    Health: {(selectedMachine.health_score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ) : null}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="animate-in fade-in-0 zoom-in-95 duration-200">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <SelectItem key={i} value={`loading-${i}`} disabled className="p-3">
                <div className="flex items-center justify-between w-full">
                  <div className="flex flex-col items-start">
                    <div className="h-4 w-32 bg-gray-300 rounded animate-pulse mb-1"></div>
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-12 bg-gray-300 rounded animate-pulse"></div>
                      <div className="h-5 w-16 bg-gray-300 rounded animate-pulse"></div>
                      <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </SelectItem>
            ))
          ) : (
            machines.map((machine) => (
              <SelectItem key={machine.id} value={machine.id} className="p-3">
                <div className="flex items-center justify-between w-full">
                  <div className="flex flex-col items-start">
                    <div className="font-medium">{machine.name}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        Type {machine.type}
                      </Badge>
                      <Badge className={`text-xs ${getStatusColor(machine.status)}`}>
                        {getStatusLabel(machine.status)}
                      </Badge>
                      <span className={`text-xs font-medium ${getHealthColor(machine.health_score)}`}>
                        Health: {(machine.health_score * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="h-4 w-4 bg-gray-300 rounded animate-pulse"></div>
          <span>Loading machines...</span>
        </div>
      )}
    </div>
  );
};

export default MachineSelector;
