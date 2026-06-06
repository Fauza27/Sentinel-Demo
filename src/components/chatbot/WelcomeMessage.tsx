import * as React from 'react';
import {
  Bot,
  Wrench,
  AlertTriangle,
  BarChart3,
  HelpCircle,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { QuickActions } from './QuickActions';
import type { WelcomeMessageProps, QuickAction } from '@/types/chatbot';

const defaultQuickActions: QuickAction[] = [
  {
    id: 'status',
    label: 'Status Mesin Kritis',
    icon: AlertTriangle,
    query: 'Tampilkan mesin dengan status paling kritis saat ini',
    autoSend: false,
  },
  {
    id: 'predict',
    label: 'Prediksi Kegagalan',
    icon: BarChart3,
    query: 'Berapa probabilitas kegagalan untuk mesin L12345?',
    autoSend: false,
  },
  {
    id: 'schedule',
    label: 'Optimasi Jadwal',
    icon: Wrench,
    query: 'Tolong optimasi jadwal maintenance untuk minggu ini',
    autoSend: false,
  },
  {
    id: 'simulation',
    label: 'Simulasi Dampak',
    icon: Zap,
    query: 'Simulasikan dampak jika maintenance mesin M67890 ditunda 3 hari',
    autoSend: false,
  },
  {
    id: 'report',
    label: 'Laporan Mingguan',
    icon: BarChart3,
    query: 'Buatkan ringkasan laporan maintenance minggu ini',
    autoSend: false,
  },
  {
    id: 'sop',
    label: 'Cari SOP',
    icon: HelpCircle,
    query: 'Bagaimana prosedur SOP untuk perbaikan Heat Dissipation Failure?',
    autoSend: false,
  },
  {
    id: 'cost',
    label: 'Analisis Biaya',
    icon: BarChart3,
    query: 'Berapa total estimasi biaya maintenance bulan ini?',
    autoSend: false,
  },
  {
    id: 'technician',
    label: 'Ketersediaan Teknisi',
    icon: Wrench,
    query: 'Siapa teknisi yang tersedia untuk perbaikan kelistrikan (Power Failure)?',
    autoSend: false,
  },
  {
    id: 'history',
    label: 'Riwayat Perawatan',
    icon: AlertTriangle,
    query: 'Tampilkan riwayat maintenance untuk mesin H54321',
    autoSend: false,
  },
  {
    id: 'digital-twin',
    label: 'Analisis Komponen',
    icon: Zap,
    query: 'Komponen apa yang paling bermasalah pada mesin L12345?',
    autoSend: false,
  },
];

export function WelcomeMessage({ onQuickAction }: WelcomeMessageProps) {
  const handleActionClick = React.useCallback(
    (action: QuickAction) => {
      onQuickAction(action.query);
    },
    [onQuickAction]
  );

  return (
    <div
      className="flex flex-col items-center justify-center h-full px-4 py-8"
      data-testid="welcome-message"
    >
      <div className={cn(
        'w-16 h-16 rounded-full mb-6',
        'bg-primary/20 flex items-center justify-center',
        'ring-2 ring-primary/30'
      )}>
        <Bot className="h-8 w-8 text-primary" />
      </div>

      <h2 className="text-2xl font-semibold text-foreground mb-2 text-center">
        Welcome to Maintenance Copilot
      </h2>
      <p className="text-muted-foreground text-center max-w-md mb-8">
        I'm your AI assistant for predictive maintenance. Ask me about machine status,
        failure predictions, maintenance recommendations, or any other questions.
      </p>

      <div className="w-full max-w-lg">
        <p className="text-sm text-muted-foreground text-center mb-3">
          Quick actions to get started:
        </p>
        <QuickActions
          actions={defaultQuickActions}
          onActionClick={handleActionClick}
        />
      </div>
    </div>
  );
}

export default WelcomeMessage;
