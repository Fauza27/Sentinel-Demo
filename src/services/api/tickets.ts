// Mock Ticket API Service - No backend required
import type {
  MaintenanceTicket,
  TicketFilters,
  TicketSummary,
  TicketAnalytics,
  CalendarDay,
  TechnicianAvailability,
  CreateTicketRequest,
  RescheduleRequest,
  ExportOptions,
  PaginationInfo,
  TicketStatus,
  CancelTicketResult
} from '../../types/tickets';

export class APIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public field?: string, public status?: number) {
    super(message);
    this.name = 'ValidationError';
  }
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const now = new Date();
const oneDay = 86400000;

const MOCK_TICKETS: MaintenanceTicket[] = [
  {
    ticket_id: 'TKT-20251201-001',
    product_id: 'L12345',
    type: 'Low Quality',
    maintenance_type: 'Corrective',
    failure_type: 'Heat Dissipation Failure',
    status: 'Scheduled',
    technician_assigned: 'Budi Santoso',
    scheduled_start: new Date(now.getTime() + oneDay).toISOString(),
    scheduled_end: new Date(now.getTime() + oneDay + 4 * 3600000).toISOString(),
    estimated_duration_hours: 4,
    estimated_cost: 2500000,
    notes: [{ timestamp: now.toISOString(), user: 'System', note: 'Ticket created via priority queue' }],
    created_at: new Date(now.getTime() - oneDay).toISOString(),
    updated_at: now.toISOString(),
  },
  {
    ticket_id: 'TKT-20251201-002',
    product_id: 'M67890',
    type: 'Medium Quality',
    maintenance_type: 'Preventive',
    failure_type: 'Tool Wear Failure',
    status: 'In Progress',
    technician_assigned: 'Andi Pratama',
    scheduled_start: new Date(now.getTime() - 2 * 3600000).toISOString(),
    scheduled_end: new Date(now.getTime() + 2 * 3600000).toISOString(),
    estimated_duration_hours: 4,
    actual_start: new Date(now.getTime() - 2 * 3600000).toISOString(),
    estimated_cost: 1800000,
    notes: [{ timestamp: now.toISOString(), user: 'Andi Pratama', note: 'Started tool replacement' }],
    created_at: new Date(now.getTime() - 2 * oneDay).toISOString(),
    updated_at: now.toISOString(),
  },
  {
    ticket_id: 'TKT-20251130-001',
    product_id: 'H54321',
    type: 'High Quality',
    maintenance_type: 'Corrective',
    failure_type: 'Power Failure',
    status: 'Completed',
    technician_assigned: 'Fajar Rahman',
    scheduled_start: new Date(now.getTime() - 3 * oneDay).toISOString(),
    scheduled_end: new Date(now.getTime() - 3 * oneDay + 3 * 3600000).toISOString(),
    estimated_duration_hours: 3,
    actual_start: new Date(now.getTime() - 3 * oneDay).toISOString(),
    actual_end: new Date(now.getTime() - 3 * oneDay + 2.5 * 3600000).toISOString(),
    estimated_cost: 1200000,
    actual_cost: 1150000,
    notes: [],
    created_at: new Date(now.getTime() - 4 * oneDay).toISOString(),
    updated_at: new Date(now.getTime() - 3 * oneDay).toISOString(),
  },
  {
    ticket_id: 'TKT-20251128-001',
    product_id: 'L99999',
    type: 'Low Quality',
    maintenance_type: 'Preventive',
    failure_type: 'Random Failures',
    status: 'Cancelled',
    technician_assigned: 'Joko Susilo',
    scheduled_start: new Date(now.getTime() - 5 * oneDay).toISOString(),
    scheduled_end: new Date(now.getTime() - 5 * oneDay + 2 * 3600000).toISOString(),
    estimated_duration_hours: 2,
    estimated_cost: 500000,
    notes: [{ timestamp: new Date(now.getTime() - 4 * oneDay).toISOString(), user: 'Admin', note: 'Cancelled: False alarm after re-diagnosis' }],
    created_at: new Date(now.getTime() - 6 * oneDay).toISOString(),
    updated_at: new Date(now.getTime() - 4 * oneDay).toISOString(),
  },
];

export class TicketAPIService {
  async getTickets(_filters: TicketFilters, _signal?: AbortSignal): Promise<{
    tickets: MaintenanceTicket[];
    pagination: PaginationInfo;
  }> {
    await delay(400);

    return {
      tickets: MOCK_TICKETS,
      pagination: {
        current_page: 1,
        total_pages: 1,
        total_items: MOCK_TICKETS.length,
        items_per_page: 20,
        has_next: false,
        has_previous: false,
      },
    };
  }

  async getTicketDetail(ticketId: string): Promise<MaintenanceTicket> {
    await delay(300);
    const ticket = MOCK_TICKETS.find(t => t.ticket_id === ticketId);
    if (!ticket) throw new APIError('Ticket not found', 404);
    return ticket;
  }

  async createTicket(data: CreateTicketRequest): Promise<MaintenanceTicket> {
    await delay(600);

    const newTicket: MaintenanceTicket = {
      ticket_id: `TKT-${Date.now()}`,
      product_id: data.product_id,
      type: '',
      maintenance_type: data.maintenance_type as MaintenanceTicket['maintenance_type'],
      failure_type: data.failure_type,
      status: 'Scheduled',
      technician_assigned: data.technician_assigned,
      scheduled_start: data.scheduled_start,
      scheduled_end: new Date(new Date(data.scheduled_start).getTime() + data.estimated_duration_hours * 3600000).toISOString(),
      estimated_duration_hours: data.estimated_duration_hours,
      estimated_cost: data.estimated_cost,
      notes: data.notes ? [{ timestamp: new Date().toISOString(), user: 'System', note: data.notes }] : [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    MOCK_TICKETS.unshift(newTicket);
    return newTicket;
  }

  async getMachinesForSuggestions(): Promise<Array<{ product_id: string; type: string }>> {
    await delay(200);
    return [
      { product_id: 'L12345', type: 'Low Quality' },
      { product_id: 'M67890', type: 'Medium Quality' },
      { product_id: 'H54321', type: 'High Quality' },
      { product_id: 'L99999', type: 'Low Quality' },
    ];
  }

  async getAvailableTechnicians(): Promise<{
    all_technicians: string[];
    technicians_by_skill: Record<string, string[]>;
  }> {
    await delay(200);
    return {
      all_technicians: [
        'Budi Santoso', 'Siti Rahayu', 'Andi Pratama', 'Dewi Lestari', 'Eko Wijaya',
        'Fajar Rahman', 'Gita Permata', 'Hendra Kusuma', 'Iqbal Maulana', 'Joko Susilo', 'Kiki Amalia',
      ],
      technicians_by_skill: {
        'Thermal Specialist': ['Budi Santoso', 'Siti Rahayu'],
        'Mechanical Technician': ['Andi Pratama', 'Dewi Lestari', 'Eko Wijaya'],
        'Electrical Engineer': ['Fajar Rahman', 'Gita Permata'],
        'Senior Mechanical Engineer': ['Hendra Kusuma'],
        'General Technician': ['Iqbal Maulana', 'Joko Susilo', 'Kiki Amalia'],
      },
    };
  }

  async cancelTicket(ticketId: string, reason: string, cancelledBy: string): Promise<CancelTicketResult> {
    await delay(500);
    return {
      success: true,
      ticket_id: ticketId,
      product_id: 'L12345',
      cancelled_at: new Date().toISOString(),
      cancelled_by: cancelledBy,
      reason: reason,
      restored_data: { message: 'Sensor data restored', backup_id: 'BK-DEMO-001' },
    };
  }

  async rescheduleTicket(ticketId: string, data: RescheduleRequest): Promise<MaintenanceTicket> {
    await delay(500);
    const ticket = MOCK_TICKETS.find(t => t.ticket_id === ticketId) || MOCK_TICKETS[0];
    return { ...ticket, scheduled_start: data.new_scheduled_start || ticket.scheduled_start, status: 'Scheduled', updated_at: new Date().toISOString() };
  }

  async updateTicketStatus(ticketId: string, status: TicketStatus, _notes?: string): Promise<MaintenanceTicket> {
    await delay(400);
    const ticket = MOCK_TICKETS.find(t => t.ticket_id === ticketId) || MOCK_TICKETS[0];
    return { ...ticket, status: status as MaintenanceTicket['status'], updated_at: new Date().toISOString() };
  }

  async addTicketNote(ticketId: string, _note: string): Promise<MaintenanceTicket> {
    await delay(300);
    const ticket = MOCK_TICKETS.find(t => t.ticket_id === ticketId) || MOCK_TICKETS[0];
    return ticket;
  }

  async reopenTicket(ticketId: string, _reason: string, _newFailureTimestamp: string): Promise<MaintenanceTicket> {
    await delay(400);
    const ticket = MOCK_TICKETS.find(t => t.ticket_id === ticketId) || MOCK_TICKETS[0];
    return { ...ticket, status: 'Scheduled', updated_at: new Date().toISOString() };
  }

  async deleteTicket(_ticketId: string): Promise<{ success: boolean }> {
    await delay(300);
    return { success: true };
  }

  async getTicketSummary(_period: 'all' | 'month' | 'year', _signal?: AbortSignal): Promise<TicketSummary> {
    await delay(400);
    return {
      total_tickets: 156,
      monthly_tickets: 24,
      growth_percentage: 12.5,
      mttr: 3.8,
      repeat_failure_rate: 8.2,
      total_cost: 125000000,
      month_comparison: { current_month: 24, previous_month: 21 },
    };
  }

  async getTicketAnalytics(_period: 'month' | 'quarter' | 'year'): Promise<TicketAnalytics> {
    await delay(500);
    return {
      top_failing_machines: [
        { product_id: 'L12345', type: 'Low Quality', failure_count: 8, total_cost: 18500000, total_downtime: 32 },
        { product_id: 'L99999', type: 'Low Quality', failure_count: 5, total_cost: 12000000, total_downtime: 18 },
        { product_id: 'M67890', type: 'Medium Quality', failure_count: 3, total_cost: 8500000, total_downtime: 12 },
      ],
      cost_trend_by_month: [
        { month: '2025-07', total_cost: 15000000, ticket_count: 18 },
        { month: '2025-08', total_cost: 18000000, ticket_count: 22 },
        { month: '2025-09', total_cost: 16500000, ticket_count: 20 },
        { month: '2025-10', total_cost: 21000000, ticket_count: 25 },
        { month: '2025-11', total_cost: 19500000, ticket_count: 23 },
        { month: '2025-12', total_cost: 22000000, ticket_count: 24 },
      ],
      cost_by_failure_type: [
        { failure_type: 'Heat Dissipation Failure', total_cost: 35000000, percentage: 28, ticket_count: 30 },
        { failure_type: 'Tool Wear Failure', total_cost: 42000000, percentage: 33.6, ticket_count: 45 },
        { failure_type: 'Power Failure', total_cost: 22000000, percentage: 17.6, ticket_count: 20 },
        { failure_type: 'Overstrain Failure', total_cost: 18000000, percentage: 14.4, ticket_count: 15 },
        { failure_type: 'Random Failures', total_cost: 8000000, percentage: 6.4, ticket_count: 10 },
      ],
      mtbf_by_type: [
        { machine_type: 'Low Quality', mtbf_hours: 720, avg_downtime: 4.5, failure_count: 45 },
        { machine_type: 'Medium Quality', mtbf_hours: 1200, avg_downtime: 3.2, failure_count: 25 },
        { machine_type: 'High Quality', mtbf_hours: 2400, avg_downtime: 2.1, failure_count: 10 },
      ],
    };
  }

  async getTicketCalendar(startDate: string, endDate: string, _filters?: Partial<TicketFilters>): Promise<CalendarDay[]> {
    await delay(400);

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days: CalendarDay[] = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const hasTicket = d.getDate() % 5 === 0;

      days.push({
        date: dateStr,
        tickets: hasTicket ? [{
          ticket_id: `TKT-CAL-${dateStr}`,
          product_id: 'L12345',
          type: 'Low Quality',
          maintenance_type: 'Preventive',
          failure_type: 'Tool Wear Failure',
          status: 'Scheduled',
          technician_assigned: 'Andi Pratama',
          scheduled_start: `${dateStr}T08:00:00`,
          scheduled_end: `${dateStr}T12:00:00`,
          estimated_duration_hours: 4,
          estimated_cost: 1500000,
          notes: [],
          created_at: dateStr,
          updated_at: dateStr,
        }] : [],
        total_cost: hasTicket ? 1500000 : 0,
        total_downtime: hasTicket ? 4 : 0,
        conflicts: [],
      });
    }

    return days;
  }

  async getTechnicianAvailability(_startDate: string, _endDate: string, _skillRequired?: string): Promise<TechnicianAvailability[]> {
    await delay(300);

    return [
      { name: 'Budi Santoso', skill: 'Thermal Specialist', available: true, available_slots: [{ start: '2025-12-15T08:00:00', end: '2025-12-15T16:00:00' }] },
      { name: 'Andi Pratama', skill: 'Mechanical Technician', available: true, available_slots: [{ start: '2025-12-15T08:00:00', end: '2025-12-15T12:00:00' }] },
      { name: 'Fajar Rahman', skill: 'Electrical Engineer', available: false, available_slots: [], currentTask: '2 scheduled task(s)' },
      { name: 'Dewi Lestari', skill: 'Mechanical Technician', available: true, available_slots: [{ start: '2025-12-15T13:00:00', end: '2025-12-15T17:00:00' }] },
      { name: 'Hendra Kusuma', skill: 'Senior Mechanical Engineer', available: true, available_slots: [{ start: '2025-12-15T08:00:00', end: '2025-12-15T16:00:00' }] },
    ];
  }

  async validateSchedule(_schedules: any[]): Promise<{
    is_valid: boolean;
    errors: string[];
    warnings: string[];
    alternative_suggestions: any[];
  }> {
    await delay(300);
    return { is_valid: true, errors: [], warnings: ['Consider spreading maintenance across multiple days'], alternative_suggestions: [] };
  }

  async exportTickets(_options: ExportOptions): Promise<Blob> {
    await delay(500);
    const csvContent = 'ticket_id,product_id,status,failure_type,technician\n' +
      MOCK_TICKETS.map(t => `${t.ticket_id},${t.product_id},${t.status},${t.failure_type},${t.technician_assigned}`).join('\n');
    return new Blob([csvContent], { type: 'text/csv' });
  }

  async optimizeSchedule(_data: any): Promise<any> {
    await delay(800);
    return {
      status: 'success',
      data: {
        optimized_schedule: MOCK_TICKETS.filter(t => t.status === 'Scheduled').map((t, i) => ({
          day: new Date(now.getTime() + (i + 1) * oneDay).toISOString().split('T')[0],
          tasks: [{
            product_id: t.product_id,
            time_slot: '08:00-12:00',
            technician: t.technician_assigned,
            maintenance_type: t.maintenance_type,
            estimated_cost: t.estimated_cost,
          }],
        })),
        metrics: { total_machines: 2, total_cost: 4300000, total_downtime_hours: 8, conflicts_resolved: 1 },
      },
    };
  }

  async confirmSchedule(_data: any): Promise<any> {
    await delay(600);
    return { status: 'success', message: 'Schedule confirmed and tickets created', data: { tickets_created: 2 } };
  }

  async getAllTicketsForExport(
    _filters: Partial<TicketFilters>,
    onProgress?: (loaded: number, total: number) => void
  ): Promise<{ tickets: MaintenanceTicket[]; totalCount: number }> {
    await delay(400);
    onProgress?.(MOCK_TICKETS.length, MOCK_TICKETS.length);
    return { tickets: MOCK_TICKETS, totalCount: MOCK_TICKETS.length };
  }
}

// Singleton instance
export const ticketAPI = new TicketAPIService();