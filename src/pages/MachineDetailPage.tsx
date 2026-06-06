import React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMachineDetail } from '@/hooks/useMachineDetail';
import { MaintenanceHistoryTable } from '@/components/digital-twin/MaintenanceHistoryTable';
import { DigitalTwinService, type MaintenanceRecord } from '@/services/api/digitalTwinService';
import { useTimeline, timelineToTrendData } from '@/hooks/useTimeline';
import {
  ThreeDViewer,
  PartStatusPanel,
  PredictedFailurePanel,
  HealthTrendChart,
  PartDetailPopup,
  MachineMetricsPanel,
} from '@/components/digital-twin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

// --- HELPER FUNCTIONS ---

function DetailPageSkeleton() {
  return (
    <div className='space-y-8' data-testid='detail-page-loading'>
      <div className='flex items-center gap-4'>
        <Skeleton className='h-10 w-10 rounded-md' />
        <div className='space-y-2'>
          <Skeleton className='h-8 w-64' />
          <Skeleton className='h-4 w-40' />
        </div>
      </div>
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2'>
          <Skeleton className='h-[450px] w-full rounded-xl' />
        </div>
        <div className='space-y-4'>
          <Skeleton className='h-48 w-full rounded-xl' />
          <Skeleton className='h-48 w-full rounded-xl' />
        </div>
      </div>
      <div className='space-y-4'>
        <Skeleton className='h-6 w-32' />
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4'>
          <Skeleton className='h-40 w-full rounded-xl' />
          <Skeleton className='h-40 w-full rounded-xl' />
          <Skeleton className='h-40 w-full rounded-xl' />
          <Skeleton className='h-40 w-full rounded-xl' />
        </div>
      </div>
      <Skeleton className='h-[350px] w-full rounded-xl' />
    </div>
  );
}

function ErrorDisplay({
  error,
  onRetry,
  onBack,
}: {
  error: Error | null;
  onRetry: () => void;
  onBack: () => void;
}) {
  return (
    <div
      className='flex flex-col items-center justify-center py-20 text-center'
      data-testid='machine-detail-error'
    >
      <div className='bg-destructive/10 p-4 rounded-full mb-4'>
        <AlertTriangle className='h-10 w-10 text-destructive' />
      </div>
      <h2 className='text-xl font-bold mb-2'>Failed to load machine data</h2>
      <p className='text-muted-foreground mb-6 max-w-md'>
        {error?.message || 'An unexpected error occurred while loading the machine details.'}
      </p>
      <div className='flex gap-3'>
        <Button onClick={onBack} variant='outline'>
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to List
        </Button>
        <Button onClick={onRetry}>
          <RefreshCw className='h-4 w-4 mr-2' />
          Try Again
        </Button>
      </div>
    </div>
  );
}

// --- MAIN COMPONENT ---

export function MachineDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  const {
    machineData,
    selectedPart,
    setSelectedPart,
    isLoading,
    isError,
    error,
    refetch,
  } = useMachineDetail(productId ?? null);

  const { timeline } = useTimeline(productId ?? null);
  const [maintenanceHistory, setMaintenanceHistory] = useState<MaintenanceRecord[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  // State: Popup Management
  const [popupPart, setPopupPart] = useState<any | null>(null);
  const [popupPosition, setPopupPosition] = useState<any>({ x: 0, y: 0 });
  const [isPopupVisible, setIsPopupVisible] = useState(false);

  const getStatusBadgeClass = (status: string | null) => {
    const s = status || 'Normal';
    switch (s) {
    case 'Critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'Warning': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    case 'Info': // Caution
      return 'bg-[hsl(80,70%,54%)]/20 text-[hsl(80,70%,54%)] border-[hsl(80,70%,54%)]/30';
    case 'Maintenance': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    case 'Normal':
    default: return 'bg-green-500/20 text-green-400 border-green-500/30';
    }
  };

  const getStatusLabel = (status: string | null) => {
    if (!status) return 'Normal';
    if (status === 'Info') return 'Caution';
    return status;
  };

  useEffect(() => {
    if (!productId) return;

    const fetchHistory = async () => {
      setIsHistoryLoading(true);
      try {
        const res = await DigitalTwinService.getMaintenanceHistory(productId, 5);
        if (res.status === 'success') {
          setMaintenanceHistory(res.data.maintenance_history);
        }
      } catch (error) {
        console.error('Failed to load maintenance history', error);
      } finally {
        setIsHistoryLoading(false);
      }
    };

    fetchHistory();
  }, [productId]);

  const handleBack = () => {
    navigate('/machines');
  };

  const handlePartSelect = useCallback((partName: string | null) => {
    setSelectedPart(partName);
    if (partName && machineData) {
      const partDetail = machineData.parts.find((p) => p.part_name === partName);

      if (partDetail) {
        setPopupPart(partDetail);
        setPopupPosition({
          x: Math.min(window.innerWidth - 350, window.innerWidth * 0.6),
          y: 150
        });
        setIsPopupVisible(true);
      }
    } else {
      setIsPopupVisible(false);
    }
  }, [machineData, setSelectedPart]);

  const handlePopupClose = useCallback(() => {
    setIsPopupVisible(false);
    setPopupPart(null);
  }, []);

  if (isLoading) return <div className='container mx-auto p-6'><DetailPageSkeleton /></div>;

  if (isError || !machineData) {
    return <div className='container mx-auto p-6'><ErrorDisplay error={error} onRetry={refetch} onBack={handleBack}/></div>;
  }

  const currentStatus = machineData.alert_level || (
    machineData.overall_health < 30 ? 'Critical' :
      machineData.overall_health < 50 ? 'Warning' :
        'Normal'
  );

  const badgeClass = getStatusBadgeClass(currentStatus);
  const statusLabel = getStatusLabel(currentStatus);

  return (
    <div className='container mx-auto p-6 space-y-8 pb-20'>

      {/* HEADER SECTION */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6'>
        <div className='flex items-center gap-4'>
          <Button variant='ghost' size='icon' onClick={handleBack} className='rounded-full'>
            <ArrowLeft className='h-5 w-5' />
          </Button>

          <div>
            <div className='flex items-center gap-3 mb-1'>
              <h1 className='text-3xl font-bold tracking-tight'>
                {machineData.product_id}
              </h1>

              <Badge
                variant='outline'
                className={cn('text-sm px-2.5 py-0.5 h-6 font-semibold', badgeClass)}
              >
                {statusLabel}
              </Badge>

              <Badge
                variant='secondary'
                className='text-sm px-2.5 py-0.5 h-6 bg-slate-800 text-slate-300 hover:bg-slate-700'
              >
                Type {machineData.machine_type}
              </Badge>
            </div>

            <p className='text-sm text-muted-foreground flex items-center gap-2'>
               Last updated: {new Date(machineData.timestamp).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <PartDetailPopup
        part={popupPart}
        position={popupPosition}
        onClose={handlePopupClose}
        isVisible={isPopupVisible}
      />

      {/* MAIN LAYOUT */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>

        {/* 3D Viewer */}
        <div className='lg:col-span-2 min-h-[500px]'>
          <ThreeDViewer
            machineData={machineData}
            selectedPart={selectedPart}
            onPartSelect={handlePartSelect}
            isLoading={false}
          />
        </div>

        {/* Side Panel */}
        <div className='space-y-6 flex flex-col h-full'>
          <MachineMetricsPanel
            overallHealth={machineData.overall_health}
            probability={machineData.predicted_failure?.probability || 0}
            remainingUsefulLife={machineData.remaining_useful_life ?? 0}
          />

          <div className='flex-1'>
            <PredictedFailurePanel
              prediction={machineData.predicted_failure}
            />
          </div>
        </div>
      </div>

      {/* Part Status & Health Trend Chart */}
      <div className='space-y-6 w-full'>
        <PartStatusPanel
          parts={machineData.parts}
          selectedPart={selectedPart}
          onPartSelect={handlePartSelect}
        />

        {timeline.length > 0 && (
          <div className='w-full bg-card rounded-xl border shadow-sm p-6'>
            <div className='flex items-center justify-between mb-6'>
              <div>
                <h3 className='text-lg font-semibold'>Health Trend History</h3>
                <p className='text-sm text-muted-foreground'>Historical performance data over the last 7 days</p>
              </div>
            </div>

            <div className='w-full h-[450px]'>
              <HealthTrendChart
                data={timelineToTrendData(timeline)}
                height={350}
                showLegend={true}
              />
            </div>

            <div className='w-full'>
              <MaintenanceHistoryTable
                history={maintenanceHistory}
                isLoading={isHistoryLoading}
              />
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default MachineDetailPage;