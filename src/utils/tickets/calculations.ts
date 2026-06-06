// Ticket calculation utilities
import type { MaintenanceTicket, CalendarDay } from '../../types/tickets';

/**
 * Calculates the total cost for tickets on a specific day
 * @param tickets Array of maintenance tickets for a day
 * @returns Total cost for the day
 */
export function calculateDailyCost(tickets: MaintenanceTicket[]): number {
  if (!Array.isArray(tickets)) {
    return 0;
  }

  return tickets.reduce((total, ticket) => {
    const cost = ticket.actual_cost ?? ticket.estimated_cost ?? 0;
    return total + cost;
  }, 0);
}

/**
 * Calculates the total downtime for tickets on a specific day
 * @param tickets Array of maintenance tickets for a day
 * @returns Total downtime in hours for the day
 */
export function calculateDailyDowntime(tickets: MaintenanceTicket[]): number {
  if (!Array.isArray(tickets)) {
    return 0;
  }

  return tickets.reduce((total, ticket) => {
    // Use actual duration if available, otherwise use estimated duration
    let duration = ticket.estimated_duration_hours;

    if (ticket.actual_start && ticket.actual_end) {
      const startTime = new Date(ticket.actual_start);
      const endTime = new Date(ticket.actual_end);
      duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60); // Convert to hours
    }

    return total + (duration || 0);
  }, 0);
}

/**
 * Calculates Mean Time To Repair (MTTR) from completed tickets
 * @param tickets Array of completed maintenance tickets
 * @returns MTTR in hours
 */
export function calculateMTTR(tickets: MaintenanceTicket[]): number {
  if (!Array.isArray(tickets)) {
    return 0;
  }

  const completedTickets = tickets.filter((ticket) =>
    ticket.status === 'Completed' &&
    ticket.actual_start &&
    ticket.actual_end
  );

  if (completedTickets.length === 0) {
    return 0;
  }

  const totalRepairTime = completedTickets.reduce((total, ticket) => {
    const startTime = new Date(ticket.actual_start!);
    const endTime = new Date(ticket.actual_end!);
    const repairTime = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60); // Convert to hours
    return total + repairTime;
  }, 0);

  return totalRepairTime / completedTickets.length;
}

/**
 * Calculates repeat failure rate from tickets
 * @param tickets Array of maintenance tickets
 * @returns Repeat failure rate as percentage
 */
export function calculateRepeatFailureRate(tickets: MaintenanceTicket[]): number {
  if (!Array.isArray(tickets) || tickets.length === 0) {
    return 0;
  }

  // Group tickets by product_id and failure_type
  const failureGroups = new Map<string, number>();

  tickets.forEach((ticket) => {
    const key = `${ticket.product_id}-${ticket.failure_type}`;
    failureGroups.set(key, (failureGroups.get(key) || 0) + 1);
  });

  // Count how many failure types have occurred more than once
  const repeatFailures = Array.from(failureGroups.values()).filter((count) => count > 1).length;
  const totalFailureTypes = failureGroups.size;

  return totalFailureTypes > 0 ? (repeatFailures / totalFailureTypes) * 100 : 0;
}

/**
 * Validates that calendar day calculations are consistent
 * @param calendarDay Calendar day object to validate
 * @returns True if calculations are consistent
 */
export function validateCalendarDayCalculations(calendarDay: CalendarDay): boolean {
  const calculatedCost = calculateDailyCost(calendarDay.tickets);
  const calculatedDowntime = calculateDailyDowntime(calendarDay.tickets);

  // Allow for small floating point differences
  const costDiff = Math.abs(calendarDay.total_cost - calculatedCost);
  const downtimeDiff = Math.abs(calendarDay.total_downtime - calculatedDowntime);

  return costDiff < 0.01 && downtimeDiff < 0.01;
}