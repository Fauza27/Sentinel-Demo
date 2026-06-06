import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, List, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

// Import hooks
import { useTickets } from '@/hooks/useTickets';
import { useTicketSummary } from '@/hooks/useTicketSummary';
import { useTicketAnalytics } from '@/hooks/useTicketAnalytics';
import { useTicketCalendar } from '@/hooks/useTicketCalendar';

// Import components
import {
  TicketSummaryCards,
  TicketFilterBar,
  TicketListView,
  TicketCalendarView,
  TicketAnalyticsView,
  CreateTicketModal,
  TicketDetailModal,
  CancelTicketModal,
  RescheduleTicketModal,
  TechnicianAvailabilityModal,
  OptimizeScheduleModal,
  DeleteConfirmationModal,
  ExportOptionsModal,
  ErrorState
} from '@/components/maintenance';

// Import types
import type { MaintenanceTicket, TicketFilters } from '@/types/tickets';

export default function MaintenanceTicketsPage() {
  // View state
  const [currentView, setCurrentView] = useState<'list' | 'calendar' | 'analytics'>('list');

  // Track which views have been loaded (for lazy loading)
  const [viewsLoaded, setViewsLoaded] = useState({
    calendar: false,
    analytics: false
  });

  // Modal states
  const [modals, setModals] = useState({
    createTicket: false,
    ticketDetail: false,
    cancelTicket: false,
    rescheduleTicket: false,
    technicianAvailability: false,
    optimizeSchedule: false,
    deleteConfirmation: false,
    exportOptions: false
  });

  // Selected ticket for modals
  const [selectedTicketForAction, setSelectedTicketForAction] = useState<MaintenanceTicket | null>(null);

  // Initialize hooks - calendar and analytics with lazy loading (enabled: false)
  const ticketsHook = useTickets();
  const summaryHook = useTicketSummary();
  const analyticsHook = useTicketAnalytics({ enabled: false });
  const calendarHook = useTicketCalendar({ enabled: false });

  // Create stable references for hook functions
  const handlePageChange = useCallback((page: number) => {
    ticketsHook.setPage(page);
  }, [ticketsHook.setPage]);

  const handleSortChange = useCallback((sortBy: string) => {
    // Toggle sort order if same field, otherwise default to 'asc'
    const newOrder = ticketsHook.filters.sort_by === sortBy && ticketsHook.filters.sort_order === 'asc' ? 'desc' : 'asc';
    ticketsHook.setSorting(sortBy, newOrder);
  }, [ticketsHook.setSorting, ticketsHook.filters.sort_by, ticketsHook.filters.sort_order]);

  // Create stable references for calendar functions
  const handleDateRangeChange = useCallback((start: Date, end: Date) => {
    calendarHook.setDateRange(start, end);
  }, [calendarHook.setDateRange]);

  const handleNextMonth = useCallback(() => {
    calendarHook.goToNextMonth();
  }, [calendarHook.goToNextMonth]);

  const handlePreviousMonth = useCallback(() => {
    calendarHook.goToPreviousMonth();
  }, [calendarHook.goToPreviousMonth]);

  const handleToday = useCallback(() => {
    calendarHook.goToToday();
  }, [calendarHook.goToToday]);

  // Create stable references for analytics and summary functions
  const handleAnalyticsPeriodChange = useCallback((period: 'month' | 'quarter' | 'year') => {
    analyticsHook.setPeriod(period);
  }, [analyticsHook.setPeriod]);

  const handleSummaryPeriodChange = useCallback((period: 'all' | 'month' | 'year') => {
    summaryHook.setPeriod(period);
  }, [summaryHook.setPeriod]);

  // Modal handlers
  const openModal = useCallback((modalName: keyof typeof modals, ticket?: MaintenanceTicket) => {
    if (ticket) {
      setSelectedTicketForAction(ticket);
    }
    setModals((prev) => ({ ...prev, [modalName]: true }));
  }, []);

  const closeModal = useCallback((modalName: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [modalName]: false }));
    if (modalName !== 'createTicket') {
      setSelectedTicketForAction(null);
    }
  }, []);

  const closeAllModals = useCallback(() => {
    setModals({
      createTicket: false,
      ticketDetail: false,
      cancelTicket: false,
      rescheduleTicket: false,
      technicianAvailability: false,
      optimizeSchedule: false,
      deleteConfirmation: false,
      exportOptions: false
    });
    setSelectedTicketForAction(null);
  }, []);

  // Action handlers with cache invalidation for lazy-loaded views
  const handleTicketCreated = useCallback(async (newTicket: MaintenanceTicket) => {
    // Don't close modal here - let the modal show success message and close itself
    await ticketsHook.refreshTickets();
    await summaryHook.refreshSummary();

    // Invalidate lazy-loaded data caches
    calendarHook.invalidate();
    analyticsHook.invalidate();

    // Refetch if currently viewing that tab
    if (currentView === 'calendar') {
      calendarHook.fetchCalendar();
    }
    if (currentView === 'analytics') {
      analyticsHook.fetchAnalytics();
    }

    // Show toast with ticket ID
    toast.success(`Tiket berhasil dibuat: ${newTicket.ticket_id || 'ID tidak tersedia'}`, {
      description: 'Tiket maintenance telah dijadwalkan',
      duration: 5000,
    });
  }, [ticketsHook.refreshTickets, summaryHook.refreshSummary, calendarHook, analyticsHook, currentView]);

  const handleTicketUpdated = useCallback(async () => {
    closeAllModals();
    await ticketsHook.refreshTickets();
    await summaryHook.refreshSummary();

    // Invalidate lazy-loaded data caches
    calendarHook.invalidate();
    analyticsHook.invalidate();

    // Refetch if currently viewing that tab
    if (currentView === 'calendar') {
      calendarHook.fetchCalendar();
    }
    if (currentView === 'analytics') {
      analyticsHook.fetchAnalytics();
    }

    toast.success('Tiket berhasil diperbarui');
  }, [ticketsHook.refreshTickets, summaryHook.refreshSummary, closeAllModals, calendarHook, analyticsHook, currentView]);

  const handleTicketDeleted = useCallback(async () => {
    closeModal('deleteConfirmation');
    await ticketsHook.refreshTickets();
    await summaryHook.refreshSummary();

    // Invalidate lazy-loaded data caches
    calendarHook.invalidate();
    analyticsHook.invalidate();

    // Refetch if currently viewing that tab
    if (currentView === 'calendar') {
      calendarHook.fetchCalendar();
    }
    if (currentView === 'analytics') {
      analyticsHook.fetchAnalytics();
    }

    toast.success('Tiket berhasil dihapus');
  }, [ticketsHook.refreshTickets, summaryHook.refreshSummary, closeModal, calendarHook, analyticsHook, currentView]);

  const handleOptimizeSchedule = useCallback(() => {
    openModal('optimizeSchedule');
  }, [openModal]);

  const handleExport = useCallback(() => {
    openModal('exportOptions');
  }, [openModal]);

  const handleCheckAvailability = useCallback(() => {
    openModal('technicianAvailability');
  }, [openModal]);

  // Filter change handler
  const handleFiltersChange = useCallback((newFilters: Partial<TicketFilters>) => {
    ticketsHook.setFilters(newFilters);
  }, [ticketsHook.setFilters]);

  // View change handler with lazy loading
  const handleViewChange = useCallback((view: 'list' | 'calendar' | 'analytics') => {
    setCurrentView(view);

    // Trigger fetch on first visit to calendar tab
    if (view === 'calendar' && !viewsLoaded.calendar) {
      calendarHook.fetchCalendar();
      setViewsLoaded((prev) => ({ ...prev, calendar: true }));
    }

    // Trigger fetch on first visit to analytics tab
    if (view === 'analytics' && !viewsLoaded.analytics) {
      analyticsHook.fetchAnalytics();
      setViewsLoaded((prev) => ({ ...prev, analytics: true }));
    }
  }, [viewsLoaded, calendarHook, analyticsHook]);

  // Ticket action handlers
  const handleViewTicketDetail = useCallback(async (ticket: MaintenanceTicket) => {
    await ticketsHook.selectTicket(ticket.ticket_id);
    openModal('ticketDetail');
  }, [ticketsHook.selectTicket, openModal]);

  const handleViewTicketDetailById = useCallback(async (ticketId: string) => {
    await ticketsHook.selectTicket(ticketId);
    openModal('ticketDetail');
  }, [ticketsHook.selectTicket, openModal]);

  const handleRescheduleTicket = useCallback((ticket: MaintenanceTicket) => {
    openModal('rescheduleTicket', ticket);
  }, [openModal]);

  const handleCancelTicket = useCallback((ticket: MaintenanceTicket) => {
    openModal('cancelTicket', ticket);
  }, [openModal]);

  const handleDeleteTicket = useCallback((ticket: MaintenanceTicket) => {
    // Route to appropriate modal based on ticket status
    // Scheduled tickets use CancelTicketModal (restores sensor data)
    // Non-scheduled tickets use DeleteConfirmationModal (permanent deletion)
    if (ticket.status === 'Scheduled') {
      openModal('cancelTicket', ticket);
    } else {
      openModal('deleteConfirmation', ticket);
    }
  }, [openModal]);

  // Computed error state
  const hasError = useMemo(() => {
    return ticketsHook.error || summaryHook.error;
  }, [ticketsHook.error, summaryHook.error]);

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="max-w-full space-y-4 md:space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent flex items-center gap-2 md:gap-3">
              Maintenance Tickets
            </h1>
            <p className="text-sm md:text-base text-muted-foreground mt-2">
             Manage & schedule maintenance tickets.
            </p>
          </div>
        </header>

        {/* Summary Cards */}
        <TicketSummaryCards
          summary={summaryHook.summary}
          loading={summaryHook.loading}
          error={summaryHook.error}
          period={summaryHook.period}
          onPeriodChange={handleSummaryPeriodChange}
        />

        {/* Filter Bar */}
        <TicketFilterBar
          filters={ticketsHook.filters}
          onFiltersChange={handleFiltersChange}
          onCreateTicket={() => openModal('createTicket')}
          onOptimizeSchedule={handleOptimizeSchedule}
          onCheckAvailability={handleCheckAvailability}
          onExport={handleExport}
          hasFilters={ticketsHook.hasFilters}
          onResetFilters={ticketsHook.resetFilters}
        />

        {/* View Switcher and Content */}
        <Card className="glass-card">
          <CardHeader className="pb-3 md:pb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <CardTitle className="text-lg md:text-xl">
                {currentView === 'list' && 'Maintenance Tickets'}
                {currentView === 'calendar' && 'Maintenance Calander'}
                {currentView === 'analytics' && 'Analytics & Report'}
              </CardTitle>

              <Tabs value={currentView} onValueChange={handleViewChange} className="w-full sm:w-auto">
                <TabsList className="grid w-full grid-cols-3 sm:w-auto">
                  <TabsTrigger value="list" className="flex items-center gap-2">
                    <List className="w-4 h-4" />
                    <span className="hidden sm:inline">List</span>
                  </TabsTrigger>
                  <TabsTrigger value="calendar" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span className="hidden sm:inline">Calendar</span>
                  </TabsTrigger>
                  <TabsTrigger value="analytics" className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    <span className="hidden sm:inline">Analytics</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>

          <CardContent>
            <div className="w-full">
              {/* Error State - Inline */}
              {hasError && (
                <ErrorState
                  title="Gagal Memuat Data Tiket"
                  message={ticketsHook.error || summaryHook.error || 'Terjadi kesalahan saat memuat data'}
                  onRetry={() => {
                    ticketsHook.refreshTickets();
                    summaryHook.refreshSummary();
                  }}
                  className="my-8"
                />
              )}

              {/* List View */}
              {!hasError && currentView === 'list' && (
                <TicketListView
                  tickets={ticketsHook.tickets || []}
                  loading={ticketsHook.loading}
                  pagination={ticketsHook.pagination || {
                    current_page: 1,
                    total_pages: 1,
                    total_items: 0,
                    items_per_page: 20,
                    has_next: false,
                    has_previous: false
                  }}
                  filters={ticketsHook.filters}
                  onPageChange={handlePageChange}
                  onSort={handleSortChange}
                  onTicketSelect={handleViewTicketDetail}
                />
              )}

              {/* Calendar View */}
              {!hasError && currentView === 'calendar' && (
                <TicketCalendarView
                  calendarData={calendarHook.calendarData}
                  loading={calendarHook.loading}
                  error={calendarHook.error}
                  dateRange={calendarHook.dateRange}
                  currentMonth={calendarHook.currentMonth}
                  currentYear={calendarHook.currentYear}
                  onDateRangeChange={handleDateRangeChange}
                  onNextMonth={handleNextMonth}
                  onPreviousMonth={handlePreviousMonth}
                  onToday={handleToday}
                  onViewTicketDetail={handleViewTicketDetailById}
                  totalCostInRange={calendarHook.totalCostInRange}
                  totalDowntimeInRange={calendarHook.totalDowntimeInRange}
                  totalTicketsInRange={calendarHook.totalTicketsInRange}
                  daysWithConflicts={calendarHook.daysWithConflicts}
                />
              )}

              {/* Analytics View */}
              {!hasError && currentView === 'analytics' && (
                <TicketAnalyticsView
                  analytics={analyticsHook.analytics}
                  loading={analyticsHook.loading}
                  error={analyticsHook.error}
                  period={analyticsHook.period}
                  onPeriodChange={handleAnalyticsPeriodChange}
                  monthlyTrendData={analyticsHook.monthlyTrendChartData}
                  typeDistributionData={analyticsHook.typeDistributionChartData}
                  costTrendData={analyticsHook.costTrendChartData}
                  technicianPerformanceData={analyticsHook.technicianPerformanceChartData}
                  totalTicketsInPeriod={analyticsHook.totalTicketsInPeriod}
                  totalCostInPeriod={analyticsHook.totalCostInPeriod}
                  averageTicketsPerMonth={analyticsHook.averageTicketsPerMonth}
                  topPerformingTechnician={analyticsHook.topPerformingTechnician}
                  mostCommonMaintenanceType={analyticsHook.mostCommonMaintenanceType}
                  onRetry={analyticsHook.fetchAnalytics}
                />
              )}
            </div>
          </CardContent>
        </Card>


      </div>

      {/* Modals */}
      <CreateTicketModal
        open={modals.createTicket}
        onOpenChange={(open) => !open && closeModal('createTicket')}
        onCreate={handleTicketCreated}
      />

      <TicketDetailModal
        open={modals.ticketDetail}
        onOpenChange={(open) => !open && closeModal('ticketDetail')}
        ticket={ticketsHook.selectedTicket}
        onUpdate={handleTicketUpdated}
        onReschedule={(ticketId) => {
          const ticket = ticketsHook.tickets?.find((t) => t.ticket_id === ticketId);
          if (ticket) handleRescheduleTicket(ticket);
        }}
        onCancel={(ticketId) => {
          const ticket = ticketsHook.tickets?.find((t) => t.ticket_id === ticketId);
          if (ticket) handleCancelTicket(ticket);
        }}
        onDelete={(ticketId) => {
          const ticket = ticketsHook.tickets?.find((t) => t.ticket_id === ticketId);
          if (ticket) handleDeleteTicket(ticket);
        }}
      />

      <CancelTicketModal
        open={modals.cancelTicket}
        onOpenChange={(open) => !open && closeModal('cancelTicket')}
        ticket={selectedTicketForAction}
        onCancel={() => handleTicketUpdated(selectedTicketForAction!)}
      />

      <RescheduleTicketModal
        open={modals.rescheduleTicket}
        onOpenChange={(open) => !open && closeModal('rescheduleTicket')}
        ticket={selectedTicketForAction}
        onReschedule={handleTicketUpdated}
      />

      <TechnicianAvailabilityModal
        isOpen={modals.technicianAvailability}
        onClose={() => closeModal('technicianAvailability')}
      />

      <OptimizeScheduleModal
        open={modals.optimizeSchedule}
        onOpenChange={(open) => !open && closeModal('optimizeSchedule')}
        onOptimizeComplete={async (result) => {
          closeModal('optimizeSchedule');
          await ticketsHook.refreshTickets();
          await summaryHook.refreshSummary();

          // Invalidate lazy-loaded data caches
          calendarHook.invalidate();
          analyticsHook.invalidate();

          // Refetch if currently viewing that tab
          if (currentView === 'calendar') {
            calendarHook.fetchCalendar();
          }
          if (currentView === 'analytics') {
            analyticsHook.fetchAnalytics();
          }

          if (result.success) {
            const ticketCount = result.ticketCount || 0;
            toast.success(`Berhasil membuat ${ticketCount} tiket maintenance!`, {
              description: result.message || 'Jadwal berhasil dioptimalkan',
              duration: 5000,
            });
          }
        }}
      />

      <DeleteConfirmationModal
        open={modals.deleteConfirmation}
        onOpenChange={(open) => !open && closeModal('deleteConfirmation')}
        ticket={selectedTicketForAction}
        onDelete={() => handleTicketDeleted(selectedTicketForAction?.ticket_id || '')}
      />

      <ExportOptionsModal
        open={modals.exportOptions}
        onOpenChange={(open) => !open && closeModal('exportOptions')}
        filters={ticketsHook.filters}
        onExport={(result) => {
          closeModal('exportOptions');
          if (result.success) {
            toast.success(`${result.ticketCount || 0} tiket berhasil diekspor`);
          } else {
            toast.error('Gagal mengekspor data');
          }
        }}
      />
    </div>
  );
}