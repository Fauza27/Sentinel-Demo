/**
 * Calendar grid generation utilities for the TicketCalendarView component.
 * Handles proper alignment of days with day-of-week headers.
 */

export interface CalendarGridCell {
  date: Date | null;
  isCurrentMonth: boolean;
  isToday: boolean;
}

/**
 * Generates a calendar grid for a given month and year.
 * The grid always has exactly 7 columns (Sunday through Saturday).
 * Placeholder cells (null dates) are added for alignment.
 *
 * @param year - The year of the calendar
 * @param month - The month (0-indexed, 0 = January)
 * @returns Array of CalendarGridCell objects representing the grid
 */
export function generateCalendarGrid(year: number, month: number): CalendarGridCell[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get the first and last day of the month
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // Get the day of week for the first day (0 = Sunday, 6 = Saturday)
  const startOffset = firstDayOfMonth.getDay();

  // Calculate total days in the month
  const totalDaysInMonth = lastDayOfMonth.getDate();

  // Calculate total cells needed (must be multiple of 7)
  const totalCells = Math.ceil((startOffset + totalDaysInMonth) / 7) * 7;

  const grid: CalendarGridCell[] = [];

  // Add placeholder cells for days before the first day of the month
  for (let i = 0; i < startOffset; i++) {
    // Calculate the date from the previous month
    const prevMonthDate = new Date(year, month, 1 - (startOffset - i));
    grid.push({
      date: prevMonthDate,
      isCurrentMonth: false,
      isToday: prevMonthDate.getTime() === today.getTime()
    });
  }

  // Add actual days of the month
  for (let day = 1; day <= totalDaysInMonth; day++) {
    const date = new Date(year, month, day);
    grid.push({
      date,
      isCurrentMonth: true,
      isToday: date.getTime() === today.getTime()
    });
  }

  // Add placeholder cells for days after the last day of the month
  const remainingCells = totalCells - grid.length;
  for (let i = 1; i <= remainingCells; i++) {
    const nextMonthDate = new Date(year, month + 1, i);
    grid.push({
      date: nextMonthDate,
      isCurrentMonth: false,
      isToday: nextMonthDate.getTime() === today.getTime()
    });
  }

  return grid;
}

/**
 * Validates that a calendar grid has exactly 7 columns.
 *
 * @param grid - The calendar grid to validate
 * @returns true if the grid has a valid number of cells (multiple of 7)
 */
export function isValidCalendarGrid(grid: CalendarGridCell[]): boolean {
  return grid.length > 0 && grid.length % 7 === 0;
}

/**
 * Gets the column index (0-6) for a given date in the calendar grid.
 * 0 = Sunday, 6 = Saturday
 *
 * @param date - The date to get the column for
 * @returns The column index (0-6)
 */
export function getColumnIndex(date: Date): number {
  return date.getDay();
}

/**
 * Verifies that the first day of the month appears in the correct column.
 *
 * @param grid - The calendar grid
 * @param year - The year
 * @param month - The month (0-indexed)
 * @returns true if the first day is in the correct column
 */
export function isFirstDayAligned(grid: CalendarGridCell[], year: number, month: number): boolean {
  const firstDayOfMonth = new Date(year, month, 1);
  const expectedColumn = firstDayOfMonth.getDay();

  // Find the first cell that is in the current month
  const firstCurrentMonthIndex = grid.findIndex((cell) => cell.isCurrentMonth);

  if (firstCurrentMonthIndex === -1) return false;

  // The index should match the expected column (since first row starts at index 0)
  return firstCurrentMonthIndex % 7 === expectedColumn;
}

/**
 * Gets all rows of the calendar grid.
 * Each row contains exactly 7 cells.
 *
 * @param grid - The calendar grid
 * @returns Array of rows, each containing 7 cells
 */
export function getCalendarRows(grid: CalendarGridCell[]): CalendarGridCell[][] {
  const rows: CalendarGridCell[][] = [];
  for (let i = 0; i < grid.length; i += 7) {
    rows.push(grid.slice(i, i + 7));
  }
  return rows;
}
