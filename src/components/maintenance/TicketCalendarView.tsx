import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Skeleton } from '../ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  AlertTriangle,
  Clock,
  DollarSign,
  Wrench,
  User
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useIsMobile } from '@/hooks/useMobile';
import { generateCalendarGrid } from '../../utils/tickets/calendar';
import type { CalendarDay } from '../../types/tickets';

interface TicketCalendarViewProps {
  calendarData: CalendarDay[];
  loading: boolean;
  error: string | null;
  dateRange: { start: Date; end: Date };
  currentMonth: string;
  currentYear: number;
  onDateRangeChange: (start: Date, end: Date) => void;
  onNextMonth: () => void;
  onPreviousMonth: () => void;
  onToday: () => void;
  onViewTicketDetail: (ticketId: string) => void;
  totalCostInRange: number;
  totalDowntimeInRange: number;
  totalTicketsInRange: number;
  daysWithConflicts: number;
}

interface DayCellProps {
  date: Date;
  dayData: CalendarDay | null;
  isToday: boolean;
  isCurrentMonth: boolean;
  onClick?: (date: Date, dayData: CalendarDay | null) => void;
  onTicketClick?: (ticketId: string) => void;
}

// Helper function to format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Helper function to format hours
const formatHours = (hours: number): string => {
  if (hours < 1) {
    return `${Math.round(hours * 60)}m`;
  }
  return `${hours.toFixed(1)}h`;
};

// Helper function to get maintenance type color
const getMaintenanceTypeColor = (type: string): string => {
  switch (type.toLowerCase()) {
  case 'emergency':
    return 'bg-red-100 text-red-800 border-red-200';
  case 'corrective':
    return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  case 'preventive':
    return 'bg-green-100 text-green-800 border-green-200';
  default:
    return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

// DayCell component
const DayCell: React.FC<DayCellProps> = ({
  date,
  dayData,
  isToday,
  isCurrentMonth,
  onClick,
  onTicketClick
}) => {
  const dayNumber = date.getDate();
  const hasTickets = dayData && dayData.tickets.length > 0;
  const hasConflicts = dayData && dayData.conflicts.length > 0;
  const totalCost = dayData?.total_cost || 0;
  const totalDowntime = dayData?.total_downtime || 0;
  const ticketCount = dayData?.tickets.length || 0;

  return (
    <div
      className={cn(
        'min-h-[80px] md:min-h-[120px] p-1 md:p-2 border border-border/30 rounded-lg cursor-pointer transition-all hover:border-primary/50 hover:shadow-sm touch-manipulation',
        !isCurrentMonth && 'bg-muted/30 text-muted-foreground',
        isToday && 'bg-primary/5 border-primary/50',
        hasConflicts && 'ring-1 md:ring-2 ring-red-200 border-red-300'
      )}
      onClick={() => onClick?.(date, dayData)}
    >
      {/* Day number and conflict indicator */}
      <div className="flex items-center justify-between mb-1 md:mb-2">
        <span className={cn(
          'text-xs md:text-sm font-medium',
          isToday && 'text-primary font-semibold',
          !isCurrentMonth && 'text-muted-foreground'
        )}>
          {dayNumber}
        </span>
        {hasConflicts && (
          <AlertTriangle className="h-2.5 w-2.5 md:h-3 md:w-3 text-red-500" />
        )}
      </div>

      {/* Tickets */}
      {hasTickets && (
        <div className="space-y-0.5 md:space-y-1 mb-1 md:mb-2">
          {/* Show up to 3 tickets on desktop, 2 on mobile */}
          {dayData.tickets.slice(0, 3).map((ticket) => (
            <div
              key={ticket.ticket_id}
              className={cn(
                'text-xs px-1 md:px-1.5 py-0.5 rounded border cursor-pointer hover:opacity-80 touch-manipulation',
                getMaintenanceTypeColor(ticket.maintenance_type)
              )}
              onClick={(e) => {
                e.stopPropagation();
                onTicketClick?.(ticket.ticket_id);
              }}
              title={`${ticket.ticket_id} - ${ticket.product_id} (${ticket.technician_assigned})`}
            >
              <div className="truncate font-medium text-xs">{ticket.product_id}</div>
              <div className="truncate text-xs opacity-75 hidden md:block">{ticket.technician_assigned}</div>
            </div>
          ))}
          {ticketCount > 3 && (
            <div
              className="text-xs text-primary hover:text-primary/80 text-center py-0.5 cursor-pointer font-medium"
              onClick={(e) => {
                e.stopPropagation();
                // Click on the first hidden ticket to open detail view
                onTicketClick?.(dayData.tickets[3].ticket_id);
              }}
              title={`View ${ticketCount - 3} more tickets`}
            >
              +{ticketCount - 3} more
            </div>
          )}
        </div>
      )}

      {/* Summary info */}
      {hasTickets && (
        <div className="space-y-0.5 md:space-y-1 text-xs text-muted-foreground">
          {totalCost > 0 && (
            <div className="flex items-center gap-0.5 md:gap-1">
              <DollarSign className="h-2.5 w-2.5 md:h-3 md:w-3 flex-shrink-0" />
              <span className="truncate text-xs">{formatCurrency(totalCost)}</span>
            </div>
          )}
          {totalDowntime > 0 && (
            <div className="flex items-center gap-0.5 md:gap-1">
              <Clock className="h-2.5 w-2.5 md:h-3 md:w-3 flex-shrink-0" />
              <span className="text-xs">{formatHours(totalDowntime)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Calendar Legend component
const CalendarLegend: React.FC = () => {
  return (
    <div className="flex flex-wrap gap-4 pt-4 border-t border-border/30">
      <div className="flex items-center gap-2 text-sm">
        <div className="w-3 h-3 rounded border bg-red-100 border-red-200" />
        <span className="text-muted-foreground">Emergency</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <div className="w-3 h-3 rounded border bg-yellow-100 border-yellow-200" />
        <span className="text-muted-foreground">Corrective</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <div className="w-3 h-3 rounded border bg-green-100 border-green-200" />
        <span className="text-muted-foreground">Preventive</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <AlertTriangle className="h-3 w-3 text-red-500" />
        <span className="text-muted-foreground">Conflicts</span>
      </div>
    </div>
  );
};

// Day Detail Popup component
interface DayDetailPopupProps {
  isOpen: boolean;
  onClose: () => void;
  date: Date | null;
  dayData: CalendarDay | null;
  onTicketClick: (ticketId: string) => void;
}

const DayDetailPopup: React.FC<DayDetailPopupProps> = ({
  isOpen,
  onClose,
  date,
  dayData,
  onTicketClick
}) => {
  if (!date || !dayData) return null;

  const formattedDate = date.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            {formattedDate}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Summary */}
          <div className="flex flex-wrap gap-4 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{dayData.tickets.length} tickets</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{formatCurrency(dayData.total_cost)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{formatHours(dayData.total_downtime)} downtime</span>
            </div>
          </div>

          {/* Conflicts warning */}
          {dayData.conflicts.length > 0 && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 text-red-700 font-medium mb-2">
                <AlertTriangle className="h-4 w-4" />
                <span>Scheduling Conflicts</span>
              </div>
              <ul className="text-sm text-red-600 space-y-1">
                {dayData.conflicts.map((conflict, idx) => (
                  <li key={idx}>
                    {conflict.technician}: {conflict.overlapping_tickets.length} overlapping tickets
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tickets list */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-muted-foreground">Scheduled Maintenance</h4>
            {dayData.tickets.map((ticket) => (
              <div
                key={ticket.ticket_id}
                className={cn(
                  'p-3 rounded-lg border cursor-pointer hover:shadow-md transition-shadow',
                  getMaintenanceTypeColor(ticket.maintenance_type)
                )}
                onClick={() => {
                  onTicketClick(ticket.ticket_id);
                  onClose();
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">{ticket.product_id}</span>
                      <Badge variant="outline" className="text-xs">
                        {ticket.maintenance_type}
                      </Badge>
                    </div>
                    <div className="text-xs opacity-80 space-y-0.5">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span>{ticket.technician_assigned}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>
                          {ticket.scheduled_start?.split('T')[1]?.slice(0, 5) || '00:00'} -
                          {ticket.scheduled_end?.split('T')[1]?.slice(0, 5) || '00:00'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        <span>{formatCurrency(ticket.estimated_cost)}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs shrink-0">
                    {ticket.status}
                  </Badge>
                </div>
                <div className="mt-2 text-xs opacity-70">
                  {ticket.ticket_id}
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Main TicketCalendarView component
export const TicketCalendarView: React.FC<TicketCalendarViewProps> = ({
  calendarData,
  loading,
  error,
  dateRange,
  currentMonth,
  currentYear,
  // onDateRangeChange is part of the interface but not currently used in this component
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onDateRangeChange,
  onNextMonth,
  onPreviousMonth,
  onToday,
  onViewTicketDetail,
  totalCostInRange,
  totalDowntimeInRange,
  totalTicketsInRange,
  daysWithConflicts
}) => {
  const isMobile = useIsMobile();

  // State for day detail popup
  const [selectedDay, setSelectedDay] = useState<{ date: Date; dayData: CalendarDay } | null>(null);

  // Helper function to get day data
  const getDayData = (date: Date): CalendarDay | null => {
    if (!Array.isArray(calendarData)) return null;
    const dateString = date.toISOString().split('T')[0];
    return calendarData.find((day) => day.date === dateString) || null;
  };

  // Handle day cell click - open popup if there are tickets
  const handleDayClick = (date: Date, dayData: CalendarDay | null) => {
    if (dayData && dayData.tickets.length > 0) {
      setSelectedDay({ date, dayData });
    }
  };

  // Close day detail popup
  const handleCloseDayDetail = () => {
    setSelectedDay(null);
  };

  // Generate calendar grid using the utility function
  const calendarGrid = useMemo(() => {
    const year = dateRange.start.getFullYear();
    const month = dateRange.start.getMonth();
    return generateCalendarGrid(year, month);
  }, [dateRange]);

  // Note: isToday and isCurrentMonth are now part of CalendarGridCell from generateCalendarGrid

  if (error) {
    return (
      <Card data-testid="calendar-error">
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
            <p>Error loading calendar: {error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => window.location.reload()}
              data-testid="calendar-retry-button"
            >
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base md:text-lg">
            <CalendarIcon className="h-4 w-4 md:h-5 md:w-5" />
            <span className={isMobile ? 'hidden' : ''}>Maintenance </span>Calendar
          </CardTitle>

          {/* Month navigation */}
          <div className="flex items-center gap-1 md:gap-2">
            <Button variant="ghost" size={isMobile ? 'icon-sm' : 'sm'} onClick={onPreviousMonth} disabled={loading}>
              <ChevronLeft className="h-3 w-3 md:h-4 md:w-4" />
            </Button>
            <span className="text-xs md:text-sm font-medium min-w-[80px] md:min-w-[120px] text-center">
              {isMobile ? `${currentMonth.slice(0, 3)} ${currentYear}` : `${currentMonth} ${currentYear}`}
            </span>
            <Button variant="ghost" size={isMobile ? 'icon-sm' : 'sm'} onClick={onNextMonth} disabled={loading}>
              <ChevronRight className="h-3 w-3 md:h-4 md:w-4" />
            </Button>
            <Button variant="outline" size={isMobile ? 'sm' : 'sm'} onClick={onToday} disabled={loading}>
              {isMobile ? 'Today' : 'Today'}
            </Button>
          </div>
        </div>

        {/* Summary stats */}
        <div className="flex flex-wrap gap-2 md:gap-4 text-xs md:text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <CalendarIcon className="h-4 w-4" />
            <span>{totalTicketsInRange} tickets</span>
          </div>
          <div className="flex items-center gap-1">
            <DollarSign className="h-4 w-4" />
            <span>{formatCurrency(totalCostInRange)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{formatHours(totalDowntimeInRange)} downtime</span>
          </div>
          {daysWithConflicts > 0 && (
            <div className="flex items-center gap-1 text-red-600">
              <AlertTriangle className="h-4 w-4" />
              <span>{daysWithConflicts} days with conflicts</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div data-testid="calendar-loading">
            {/* Skeleton Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 md:gap-2">
              {/* Day headers */}
              {(isMobile ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']).map((day, index) => (
                <div key={`${day}-${index}`} className="text-center text-xs md:text-sm font-semibold text-muted-foreground p-1 md:p-2">
                  {day}
                </div>
              ))}

              {/* Skeleton calendar days (35 days = 5 weeks) */}
              {Array.from({ length: 35 }).map((_, i) => (
                <div
                  key={i}
                  className="min-h-[80px] md:min-h-[120px] p-1 md:p-2 border border-border/30 rounded-lg"
                >
                  <Skeleton className="h-3 md:h-4 w-4 md:w-6 mb-1 md:mb-2" />
                  <Skeleton className="h-4 md:h-6 w-full mb-1" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              ))}
            </div>

            {/* Legend */}
            <CalendarLegend />
          </div>
        ) : (
          <div data-testid="calendar-content">
            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1 md:gap-2">
              {/* Day headers */}
              {(isMobile ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']).map((day, index) => (
                <div key={`${day}-${index}`} className="text-center text-xs md:text-sm font-semibold text-muted-foreground p-1 md:p-2">
                  {day}
                </div>
              ))}

              {/* Calendar days */}
              {calendarGrid.map((cell, index) => (
                <DayCell
                  key={cell.date ? cell.date.toISOString() : `placeholder-${index}`}
                  date={cell.date!}
                  dayData={cell.date ? getDayData(cell.date) : null}
                  isToday={cell.isToday}
                  isCurrentMonth={cell.isCurrentMonth}
                  onClick={handleDayClick}
                  onTicketClick={onViewTicketDetail}
                />
              ))}
            </div>

            {/* Legend */}
            <CalendarLegend />
          </div>
        )}
      </CardContent>

      {/* Day Detail Popup */}
      <DayDetailPopup
        isOpen={selectedDay !== null}
        onClose={handleCloseDayDetail}
        date={selectedDay?.date || null}
        dayData={selectedDay?.dayData || null}
        onTicketClick={onViewTicketDetail}
      />
    </Card>
  );
};

export default TicketCalendarView;