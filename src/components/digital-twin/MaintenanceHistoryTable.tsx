import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Wrench, Clock, User } from 'lucide-react';
import type { MaintenanceRecord } from '@/services/api/digitalTwinService';

interface MaintenanceHistoryTableProps {
  history: MaintenanceRecord[];
  isLoading?: boolean;
}

export function MaintenanceHistoryTable({ history, isLoading = false }: MaintenanceHistoryTableProps) {

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
    case 'emergency': return 'bg-red-500/10 text-red-500 border-red-500/20';
    case 'corrective': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    case 'preventive': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  const formatCost = (cost: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(cost);
  };

  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle className='text-lg flex items-center gap-2'>
          <Wrench className='h-5 w-5 text-primary' />
          Maintenance History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='rounded-md border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date & Ticket</TableHead>
                <TableHead>Type & Cause</TableHead>
                <TableHead>Downtime</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Technician</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className='h-24 text-center text-muted-foreground'>
                    Loading history...
                  </TableCell>
                </TableRow>
              ) : history.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className='h-24 text-center text-muted-foreground'>
                    No maintenance records found.
                  </TableCell>
                </TableRow>
              ) : (
                history.map((record) => (
                  <TableRow key={record.ticket_id}>
                    {/* Date & Ticket */}
                    <TableCell>
                      <div className='flex flex-col'>
                        <span className='font-medium'>
                          {new Date(record.timestamp).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </span>
                        <span className='text-xs text-muted-foreground font-mono'>
                          {record.ticket_id}
                        </span>
                      </div>
                    </TableCell>

                    {/* Type & Cause */}
                    <TableCell>
                      <div className='flex flex-col gap-1 items-start'>
                        <Badge variant='outline' className={getTypeColor(record.maintenance_type)}>
                          {record.maintenance_type}
                        </Badge>
                        <span className='text-xs text-muted-foreground max-w-[200px] truncate' title={record.root_cause}>
                          {record.failure_type}
                        </span>
                      </div>
                    </TableCell>

                    {/* Downtime */}
                    <TableCell>
                      <div className='flex items-center gap-1 text-sm'>
                        <Clock className='h-3 w-3 text-muted-foreground' />
                        {record.downtime_hours.toFixed(1)} h
                      </div>
                    </TableCell>

                    {/* Cost */}
                    <TableCell>
                      <div className='flex items-center gap-1 text-sm font-medium'>
                        {formatCost(record.maintenance_cost)}
                      </div>
                    </TableCell>

                    {/* Technician */}
                    <TableCell>
                      <div className='flex items-center gap-1 text-sm text-muted-foreground'>
                        <User className='h-3 w-3' />
                        {record.technician_assigned}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}