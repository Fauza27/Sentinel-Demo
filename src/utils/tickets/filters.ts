// Ticket filtering utilities
import type { MaintenanceTicket, TicketFilters, TicketStatus, MaintenanceType } from '../../types/tickets';

/**
 * Filter tickets by product ID
 * @param tickets Array of maintenance tickets
 * @param productId Product ID to filter by
 * @returns Filtered array of tickets
 */
export function filterTicketsByProductId(
  tickets: MaintenanceTicket[],
  productId: string
): MaintenanceTicket[] {
  if (!productId || productId.trim() === '') {
    return tickets;
  }

  const trimmedProductId = productId.trim();
  return tickets.filter((ticket) =>
    ticket.product_id.trim() === trimmedProductId
  );
}

/**
 * Filter tickets by status
 * @param tickets Array of maintenance tickets
 * @param status Status to filter by
 * @returns Filtered array of tickets
 */
export function filterTicketsByStatus(
  tickets: MaintenanceTicket[],
  status: TicketStatus
): MaintenanceTicket[] {
  return tickets.filter((ticket) => ticket.status === status);
}

/**
 * Filter tickets by maintenance type
 * @param tickets Array of maintenance tickets
 * @param maintenanceType Maintenance type to filter by
 * @returns Filtered array of tickets
 */
export function filterTicketsByMaintenanceType(
  tickets: MaintenanceTicket[],
  maintenanceType: MaintenanceType
): MaintenanceTicket[] {
  return tickets.filter((ticket) => ticket.maintenance_type === maintenanceType);
}

/**
 * Filter tickets by date range
 * @param tickets Array of maintenance tickets
 * @param startDate Start date (ISO string)
 * @param endDate End date (ISO string)
 * @returns Filtered array of tickets
 */
export function filterTicketsByDateRange(
  tickets: MaintenanceTicket[],
  startDate?: string,
  endDate?: string
): MaintenanceTicket[] {
  if (!startDate && !endDate) {
    return tickets;
  }

  return tickets.filter((ticket) => {
    const ticketDate = new Date(ticket.scheduled_start);

    if (startDate && ticketDate < new Date(startDate)) {
      return false;
    }

    if (endDate && ticketDate > new Date(endDate)) {
      return false;
    }

    return true;
  });
}

/**
 * Filter tickets by search term (searches in multiple fields)
 * @param tickets Array of maintenance tickets
 * @param searchTerm Search term
 * @returns Filtered array of tickets
 */
export function filterTicketsBySearchTerm(
  tickets: MaintenanceTicket[],
  searchTerm: string
): MaintenanceTicket[] {
  if (!searchTerm || searchTerm.trim() === '') {
    return tickets;
  }

  const term = searchTerm.toLowerCase().trim();

  return tickets.filter((ticket) =>
    ticket.ticket_id.toLowerCase().includes(term) ||
    ticket.product_id.toLowerCase().includes(term) ||
    ticket.technician_assigned.toLowerCase().includes(term) ||
    ticket.failure_type.toLowerCase().includes(term) ||
    ticket.type.toLowerCase().includes(term)
  );
}

/**
 * Filter tickets by cost range
 * @param tickets Array of maintenance tickets
 * @param minCost Minimum cost (inclusive)
 * @param maxCost Maximum cost (inclusive)
 * @returns Filtered array of tickets
 */
export function filterTicketsByCostRange(
  tickets: MaintenanceTicket[],
  minCost?: number,
  maxCost?: number
): MaintenanceTicket[] {
  if (minCost === undefined && maxCost === undefined) {
    return tickets;
  }

  return tickets.filter((ticket) => {
    if (minCost !== undefined && ticket.estimated_cost < minCost) {
      return false;
    }

    if (maxCost !== undefined && ticket.estimated_cost > maxCost) {
      return false;
    }

    return true;
  });
}

/**
 * Filter tickets by technician
 * @param tickets Array of maintenance tickets
 * @param technician Technician name to filter by
 * @returns Filtered array of tickets
 */
export function filterTicketsByTechnician(
  tickets: MaintenanceTicket[],
  technician: string
): MaintenanceTicket[] {
  if (!technician || technician.trim() === '') {
    return tickets;
  }

  const trimmedTechnician = technician.trim();
  return tickets.filter((ticket) =>
    ticket.technician_assigned.trim() === trimmedTechnician
  );
}

/**
 * Filter tickets by failure type
 * @param tickets Array of maintenance tickets
 * @param failureType Failure type to filter by
 * @returns Filtered array of tickets
 */
export function filterTicketsByFailureType(
  tickets: MaintenanceTicket[],
  failureType: string
): MaintenanceTicket[] {
  if (!failureType || failureType.trim() === '') {
    return tickets;
  }

  const trimmedFailureType = failureType.trim();
  return tickets.filter((ticket) =>
    ticket.failure_type.trim() === trimmedFailureType
  );
}

/**
 * Apply all filters to tickets array
 * @param tickets Array of maintenance tickets
 * @param filters Filter configuration
 * @returns Filtered array of tickets
 */
export function applyTicketFilters(
  tickets: MaintenanceTicket[],
  filters: Partial<TicketFilters>
): MaintenanceTicket[] {
  let filteredTickets = [...tickets];

  // Apply search term filter
  if (filters.searchTerm) {
    filteredTickets = filterTicketsBySearchTerm(filteredTickets, filters.searchTerm);
  }

  // Apply product ID filter
  if (filters.product_id) {
    filteredTickets = filterTicketsByProductId(filteredTickets, filters.product_id);
  }

  // Apply status filter
  if (filters.status) {
    filteredTickets = filterTicketsByStatus(filteredTickets, filters.status);
  }

  // Apply maintenance type filter
  if (filters.maintenance_type) {
    filteredTickets = filterTicketsByMaintenanceType(filteredTickets, filters.maintenance_type);
  }

  // Apply technician filter
  if (filters.technician) {
    filteredTickets = filterTicketsByTechnician(filteredTickets, filters.technician);
  }

  // Apply failure type filter
  if (filters.failure_type) {
    filteredTickets = filterTicketsByFailureType(filteredTickets, filters.failure_type);
  }

  // Apply date range filter
  if (filters.start_date || filters.end_date) {
    filteredTickets = filterTicketsByDateRange(
      filteredTickets,
      filters.start_date,
      filters.end_date
    );
  }

  // Apply cost range filter
  if (filters.min_cost !== undefined || filters.max_cost !== undefined) {
    filteredTickets = filterTicketsByCostRange(
      filteredTickets,
      filters.min_cost,
      filters.max_cost
    );
  }

  return filteredTickets;
}