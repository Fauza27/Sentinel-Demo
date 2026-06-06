import React from 'react';
import { useState, useEffect } from 'react';
import { Activity, AlertTriangle, Wrench, CheckCircle2, TrendingUp, DollarSign, Clock, Search, Target, ClockArrowDown } from 'lucide-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { InputSidebar } from '@/components/ui/inputSidebar';
import { Badge } from '@/components/ui/badge';
import { DashboardSkeleton } from '@/components/DashboardSkeleton';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  DashboardService,
  type DashboardOverview,
  type FailureType,
  type Alert,
  type Machine
} from '@/services/api/dashboardService';

const Dashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isMachinesLoading, setIsMachinesLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [failureDist, setFailureDist] = useState<FailureType[]>([]);
  const [trendData, setTrendData] = useState<unknown[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);

  const getStatusColor = (status: string) => {
    switch (status) {
    case 'Normal': return 'status-normal';
    case 'Warning': return 'status-warning';
    case 'Critical': return 'status-critical';
    case 'Info': return 'status-caution';
    case 'Maintenance': return 'status-maintenance';
    default: return 'text-muted-foreground';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
    case 'Normal': return 'bg-status-normal';
    case 'Warning': return 'bg-status-warning';
    case 'Critical': return 'bg-status-critical';
    case 'Info': return 'bg-status-caution';
    case 'Maintenance': return 'bg-status-maintenance';
    default: return 'bg-muted';
    }
  };

  const getStatusLabel = (status: string | null) => {
    if (!status) return 'NORMAL';
    if (status.toLowerCase() === 'info') return 'CAUTION';
    return status.toUpperCase();
  };

  useEffect(() => {
    const loadAllData = async () => {
      try {
        setIsLoading(true);
        const [overviewRes, distRes, trendRes, alertsRes] = await Promise.all([
          DashboardService.getOverview(),
          DashboardService.getFailureDistribution(30),
          DashboardService.getTrends(6),
          DashboardService.getAlerts(10)
        ]);

        if (overviewRes.status === 'success') setOverview(overviewRes.data);
        if (distRes.status === 'success') setFailureDist(distRes.data.failure_types);
        if (trendRes.status === 'success') {
          const formattedTrend = trendRes.data.trend.map((t) => ({
            day: new Date(t.date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
            probability: t.avg_probability
          }));
          setTrendData(formattedTrend);
        }
        if (alertsRes.status === 'success') setAlerts(alertsRes.data.alerts);

      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const loadMachines = async () => {
      setIsMachinesLoading(true);
      try {
        const res = await DashboardService.getMachines(
          currentPage,
          10,
          debouncedSearch,
          filterType,
          filterStatus
        );

        if (res.status === 'success') {
          setMachines(res.data.machines);
          const paginationData = (res.data as any).pagination;
          if (paginationData) {
            setTotalPages(paginationData.total_pages);
          }
        }
      } catch (error) {
        console.error('Error loading machines:', error);
        setMachines([]);
      } finally {
        setIsMachinesLoading(false);
      }
    };

    loadMachines();
  }, [currentPage, debouncedSearch, filterType, filterStatus]);

  const handleFilterTypeChange = (value: string) => {
    setFilterType(value);
    setCurrentPage(1);
  };

  const handleFilterStatusChange = (value: string) => {
    setFilterStatus(value);
    setCurrentPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className='min-h-screen bg-background p-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent'>
            Dashboard
          </h1>
          <p className='text-muted-foreground mt-2'>
            Real-time machine monitoring & analytics
          </p>
        </div>
        <Badge variant='outline' className='px-4 py-2 bg-accent/10 text-accent font-medium'>
          <Activity className='w-4 h-4 mr-2' />
          Last Updated: {overview ? new Date(overview.timestamp).toLocaleString() : '-'}
        </Badge>
      </div>

      {/* Machine Status Cards */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
        {/* Card Normal */}
        <Card className='glass-card p-6 hover:glow-border transition-all animate-fade-in'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Running Normal</p>
              <p className='text-3xl font-bold mt-2 status-normal'>
                {overview?.machine_status.normal ?? '-'}
              </p>
            </div>
            <div className='p-3 rounded-xl bg-status-normal/20'>
              <CheckCircle2 className='w-8 h-8 status-normal' />
            </div>
          </div>
        </Card>

        {/* Card Failed */}
        <Card className='glass-card p-6 hover:glow-border transition-all animate-fade-in'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Failed Machines</p>
              <p className='text-3xl font-bold mt-2 status-critical'>
                {overview?.machine_status.critical ?? '-'}
              </p>
            </div>
            <div className='p-3 rounded-xl bg-status-critical/20'>
              <AlertTriangle className='w-8 h-8 status-critical' />
            </div>
          </div>
        </Card>

        {/* Card Warning */}
        <Card className='glass-card p-6 hover:glow-border transition-all animate-fade-in'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Warnings & Cautions</p>
              <p className='text-3xl font-bold mt-2 status-warning'>
                {overview ? (overview.machine_status.warning + overview.machine_status.info) : '-'}
              </p>
            </div>
            <div className='p-3 rounded-xl bg-status-warning/20'>
              <Activity className='w-8 h-8 status-warning' />
            </div>
          </div>
        </Card>

        {/* Card Maintenance */}
        <Card className='glass-card p-6 hover:glow-border transition-all animate-fade-in'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>In Maintenance</p>
              <p className='text-3xl font-bold mt-2 status-maintenance'>
                {overview?.machine_status.in_maintenance ?? '-'}
              </p>
            </div>
            <div className='p-3 rounded-xl bg-status-maintenance/20'>
              <Wrench className='w-8 h-8 status-maintenance' />
            </div>
          </div>
        </Card>
      </div>

      {/* Health Metrics & Production Summary */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <Card className='glass-card p-6'>
          <div className='flex items-center gap-3 mb-4'>
            <TrendingUp className='w-5 h-5 text-primary' />
            <p className='text-sm text-muted-foreground font-medium'>Avg Health Score</p>
          </div>
          <p className='text-3xl font-bold text-accent'>
            {overview?.health_metrics.avg_health_score ?? '-'}%
          </p>
        </Card>

        <Card className='glass-card p-6'>
          <div className='flex items-center gap-3 mb-4'>
            <AlertTriangle className='w-5 h-5 text-primary' />
            <p className='text-sm text-muted-foreground font-medium'>Avg Failure Probability</p>
          </div>
          <p className='text-3xl font-bold text-accent'>
            {overview?.health_metrics.avg_failure_probability ?? '-'}%
          </p>
        </Card>

        <Card className='glass-card p-6'>
          <div className='flex items-center gap-3 mb-4'>
            <Clock className='w-5 h-5 text-primary' />
            <p className='text-sm text-muted-foreground font-medium'>Avg Remaining Life</p>
          </div>
          <p className='text-3xl font-bold text-accent'>
            {overview?.health_metrics.avg_remaining_useful_life ?? '-'}h
          </p>
        </Card>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <Card className='glass-card p-6'>
          <div className='flex items-center gap-3 mb-4'>
            <Target className='w-5 h-5 text-primary' />
            <p className='text-sm text-muted-foreground'>Production Today</p>
          </div>
          <p className='text-3xl font-bold text-accent'>
            {overview?.production_summary.total_production_today.toFixed(0) ?? '-'} units
          </p>
        </Card>

        <Card className='glass-card p-6'>
          <div className='flex items-center gap-3 mb-4'>
            <DollarSign className='w-5 h-5 text-primary' />
            <p className='text-sm text-muted-foreground'>Maintenance Cost (Monthly)</p>
          </div>
          <p className='text-3xl font-bold text-accent'>
             Rp {overview ? (overview.production_summary.total_maintenance_cost_month / 1000000000).toFixed(2) : '-'}B
          </p>
        </Card>

        <Card className='glass-card p-6'>
          <div className='flex items-center gap-3 mb-4'>
            <ClockArrowDown className='w-5 h-5 text-primary' />
            <p className='text-sm text-muted-foreground'>Downtime (Monthly)</p>
          </div>
          <p className='text-3xl font-bold text-accent'>
            {overview?.production_summary.total_downtime_hours_month ?? '-'}h
          </p>
        </Card>
      </div>

      {/* Charts */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        <Card className='glass-card p-6'>
          <h3 className='text-lg font-semibold mb-4'>Failure Type Distribution (30 days)</h3>
          <ResponsiveContainer width='100%' height={250}>
            <BarChart data={failureDist}>
              <CartesianGrid strokeDasharray='3 3' stroke='hsl(263 30% 25%)' />
              <XAxis dataKey='type' stroke='hsl(270 20% 65%)' fontSize={12} />
              <YAxis stroke='hsl(270 20% 65%)' />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(263 60% 12%)',
                  border: '1px solid hsl(263 30% 25%)',
                  borderRadius: '0.5rem'
                }}
              />
              <Bar dataKey='count' fill='hsl(271 76% 62%)' radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className='glass-card p-6'>
          <h3 className='text-lg font-semibold mb-4'>7-Day Failure Probability Trend</h3>
          <ResponsiveContainer width='100%' height={250}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray='3 3' stroke='hsl(263 30% 25%)' />
              <XAxis dataKey='day' stroke='hsl(270 20% 65%)' />
              <YAxis stroke='hsl(270 20% 65%)' />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(263 60% 12%)',
                  border: '1px solid hsl(263 30% 25%)',
                  borderRadius: '0.5rem'
                }}
              />
              <Line
                type='monotone'
                dataKey='probability'
                stroke='hsl(280 80% 65%)'
                strokeWidth={3}
                dot={{ fill: 'hsl(280 80% 65%)', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Critical Alerts Table */}
      <Card className='glass-card p-6'>
        <h3 className='text-lg font-semibold mb-4'>Critical Alerts</h3>
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Machine ID</TableHead>
                <TableHead>Failure Type</TableHead>
                <TableHead>Probability</TableHead>
                <TableHead>Remaining Life</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alerts.map((alert, index) => (
                <TableRow key={`${alert.product_id}-${index}`}>
                  <TableCell className='font-mono font-semibold'>{alert.product_id}</TableCell>
                  <TableCell>{alert.failure_type}</TableCell>
                  <TableCell>
                    <Badge variant='outline' className={getStatusColor(alert.alert_level)}>
                      {alert.probability.toFixed(1)}%
                    </Badge>
                  </TableCell>
                  <TableCell>{alert.remaining_useful_life}h</TableCell>
                  <TableCell>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusBg(alert.alert_level)} text-white`}>
                      {getStatusLabel(alert.alert_level)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Machine Overview */}
      <Card className='glass-card p-6'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6'>
          <h3 className='text-lg font-semibold'>Machine Overview</h3>
          <div className='flex flex-col w-full gap-3 sm:w-auto sm:flex-row'>
            <div className='relative w-full sm:w-64'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
              <InputSidebar
                placeholder='Search by Machine ID...'
                className='pl-10 w-full'
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
            <div className='flex gap-2 w-full sm:w-auto'>
              <Select value={filterType} onValueChange={handleFilterTypeChange}>
                <SelectTrigger className='w-full sm:w-32'>
                  <SelectValue placeholder='Type' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Types</SelectItem>
                  <SelectItem value='L'>Type L</SelectItem>
                  <SelectItem value='M'>Type M</SelectItem>
                  <SelectItem value='H'>Type H</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={handleFilterStatusChange}>
                <SelectTrigger className='w-full sm:w-32'>
                  <SelectValue placeholder='Status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Status</SelectItem>
                  <SelectItem value='normal'>Normal</SelectItem>
                  <SelectItem value='caution'>Caution</SelectItem>
                  <SelectItem value='warning'>Warning</SelectItem>
                  <SelectItem value='critical'>Critical</SelectItem>
                  <SelectItem value='maintenance'>Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className='overflow-x-auto min-h-[400px]'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Machine ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Temp (K)</TableHead>
                <TableHead>RPM</TableHead>
                <TableHead>Torque (Nm)</TableHead>
                <TableHead>Risk Score</TableHead>
                <TableHead>Health</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isMachinesLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-16 bg-muted/40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 bg-muted/30" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full bg-muted/30" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 bg-muted/40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 bg-muted/40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 bg-muted/40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 bg-muted/40" /></TableCell>
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <Skeleton className="h-2 w-24 rounded-full bg-muted/30" />
                        <Skeleton className="h-4 w-8 bg-muted/40" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : machines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                      No machines found on this page.
                  </TableCell>
                </TableRow>
              ) : (
                machines.map((machine) => (
                  <TableRow key={machine.product_id}>
                    <TableCell className='font-mono font-semibold'>{machine.product_id}</TableCell>
                    <TableCell>
                      <Badge variant='secondary'>{machine.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusBg(machine.alert_level || 'normal')} text-white`}>
                        {getStatusLabel(machine.alert_level)}
                      </div>
                    </TableCell>
                    <TableCell>{machine.sensors.air_temperature_k.toFixed(1)}</TableCell>
                    <TableCell>{machine.sensors.rotational_speed_rpm}</TableCell>
                    <TableCell>{machine.sensors.torque_nm.toFixed(1)}</TableCell>
                    <TableCell>
                      <Badge variant='outline' className={getStatusColor(machine.alert_level || 'normal')}>
                        {machine.probability.toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <div className='w-24 h-2 bg-secondary rounded-full overflow-hidden'>
                          <div
                            className={`h-full ${getStatusBg(machine.alert_level || 'normal')}`}
                            style={{ width: `${machine.health_score}%` }}
                          />
                        </div>
                        <span className='text-sm'>{machine.health_score.toFixed(0)}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-end space-x-2 py-4">
          <button
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1 || isMachinesLoading}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </button>

          <span className="text-sm font-medium mx-2">
            Page {currentPage} of {totalPages}
          </span>
          <button
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages || isMachinesLoading}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </button>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;