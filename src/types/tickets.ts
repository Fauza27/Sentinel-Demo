// Maintenance Tickets Types and Interfaces

// Basic types
export type TicketStatus = 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
export type MaintenanceType = 'Preventive' | 'Corrective' | 'Emergency';

// Note interface
export interface TicketNote {
  timestamp: string;
  user: string;
  note: string;
}

// Technician conflict interface
export interface TechnicianConflict {
  technician: string;
  overlapping_tickets: string[];
}

// Main ticket interface
export interface MaintenanceTicket {
  ticket_id: string;
  product_id: string;
  type: string;
  maintenance_type: MaintenanceType;
  failure_type: string;
  status: TicketStatus;
  technician_assigned: string;
  scheduled_start: string;
  scheduled_end: string;
  estimated_duration_hours: number;
  actual_start?: string;
  actual_end?: string;
  estimated_cost: number;
  actual_cost?: number;
  notes: TicketNote[];
  spare_parts_planned?: Record<string, number>;
  backup_id?: string;
  created_at: string;
  updated_at: string;
}

// Calendar day interface
export interface CalendarDay {
  date: string;
  tickets: MaintenanceTicket[];
  total_cost: number;
  total_downtime: number;
  conflicts: TechnicianConflict[];
}

// Summary interface
export interface TicketSummary {
  total_tickets: number;
  monthly_tickets: number;
  growth_percentage: number;
  mttr: number;
  repeat_failure_rate: number;
  total_cost: number;
  month_comparison: {
    current_month: number;
    previous_month: number;
  };
}

// Analytics interfaces matching API response
export interface TopFailingMachine {
  product_id: string;
  type: string;  // L, M, H
  failure_count: number;
  total_cost: number;
  total_downtime: number;
}

export interface CostTrendByMonth {
  month: string;  // "2025-11", "2025-12"
  total_cost: number;
  ticket_count: number;
}

export interface CostByFailureType {
  failure_type: string;  // "No Failure", "Tool Wear Failure", etc.
  total_cost: number;
  percentage: number;
  ticket_count: number;
}

export interface MTBFByType {
  machine_type: string;  // "H", "M", "L"
  mtbf_hours: number;
  avg_downtime: number;
  failure_count: number;
}

// Analytics interface
export interface TicketAnalytics {
  top_failing_machines: TopFailingMachine[];
  cost_trend_by_month: CostTrendByMonth[];
  cost_by_failure_type: CostByFailureType[];
  mtbf_by_type: MTBFByType[];
}

// Technician availability interface
export interface TechnicianAvailability {
  name: string;
  available: boolean;
  currentTask?: string;
  nextFree?: string;
  skill?: string;
  available_slots?: {
    start: string;
    end: string;
  }[];
}

// Filter interface
export interface TicketFilters {
  searchTerm?: string;
  start_date?: string;
  end_date?: string;
  status?: TicketStatus;
  maintenance_type?: MaintenanceType;
  product_id?: string;
  technician?: string;
  failure_type?: string;
  min_cost?: number;
  max_cost?: number;
  page: number;
  limit: number;
  sort_by: string;
  sort_order: 'asc' | 'desc';
}

// Export options interface
export interface ExportOptions {
  format: 'csv' | 'excel' | 'pdf';
  filters: TicketFilters;
  includeNotes: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
}

// Pagination interface
export interface PaginationInfo {
  current_page: number;
  total_pages: number;
  total_items: number;
  items_per_page: number;
  has_next: boolean;
  has_previous: boolean;
}

// Request interfaces
export interface CreateTicketRequest {
  product_id: string;
  maintenance_type: MaintenanceType;
  failure_type: string;
  technician_assigned: string;
  scheduled_start: string; // ISO datetime
  estimated_duration_hours: number; // Default: 8
  estimated_cost: number; // Default: 5000000
  notes?: string;
}

// Machine suggestion interface for product ID autocomplete
export interface MachineSuggestion {
  product_id: string;
  type: string; // L, M, or H
}

export interface RescheduleRequest {
  new_scheduled_start: string;
  new_estimated_duration_hours: number;
  reason: string;
  new_technician_assigned?: string;
}

// Cancel ticket result interface
export interface CancelTicketResult {
  success: boolean;
  ticket_id: string;
  product_id: string;
  cancelled_at: string;
  cancelled_by: string;
  reason: string;
  restored_data: {
    message: string;
    backup_id: string;
  };
}

// State management interface
export interface TicketsPageState {
  tickets: MaintenanceTicket[];
  selectedTicket: MaintenanceTicket | null;
  loadingTickets: boolean;
  loadingSummary: boolean;
  loadingAnalytics: boolean;
  loadingCalendar: boolean;
  ticketsError: string | null;
  summaryError: string | null;
  analyticsError: string | null;
  calendarError: string | null;
  filters: TicketFilters;
  pagination: PaginationInfo;
  currentView: 'list' | 'calendar' | 'analytics';
  summary: TicketSummary | null;
  summaryPeriod: 'all' | 'month' | 'year';
  analytics: TicketAnalytics | null;
  analyticsPeriod: 'month' | 'quarter' | 'year';
  calendarData: CalendarDay[];
  calendarRange: { start: Date; end: Date };
  modals: {
    createTicket: boolean;
    ticketDetail: boolean;
    cancelTicket: boolean;
    rescheduleTicket: boolean;
    technicianAvailability: boolean;
    optimizeSchedule: boolean;
    deleteConfirmation: boolean;
    exportOptions: boolean;
  };
}