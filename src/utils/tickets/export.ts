/**
 * Client-side export utilities for maintenance tickets
 * Implements CSV, Excel, and PDF export functionality
 */

import type { MaintenanceTicket } from '../../types/tickets';

/**
 * Escapes a value for CSV format according to RFC 4180
 * - Values containing commas, quotes, or newlines are enclosed in double quotes
 * - Double quotes within values are escaped by doubling them
 */
export function escapeCSVValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  const stringValue = String(value);

  // Check if the value needs to be quoted
  const needsQuoting = stringValue.includes(',') ||
                       stringValue.includes('"') ||
                       stringValue.includes('\n') ||
                       stringValue.includes('\r');

  if (needsQuoting) {
    // Escape double quotes by doubling them and wrap in quotes
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

/**
 * Converts an array of values to a CSV row
 */
export function toCSVRow(values: unknown[]): string {
  return values.map(escapeCSVValue).join(',');
}

/**
 * Formats a date string for export
 */
function formatDateForExport(dateString: string | undefined): string {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return date.toISOString().replace('T', ' ').substring(0, 19);
  } catch {
    return dateString;
  }
}

/**
 * Formats notes array for export
 */
function formatNotesForExport(notes: MaintenanceTicket['notes']): string {
  if (!notes || notes.length === 0) return '';
  return notes.map((n) => `[${n.timestamp}] ${n.user}: ${n.note}`).join(' | ');
}

/**
 * Formats spare parts for export
 */
function formatSparePartsForExport(spareParts: Record<string, number> | undefined): string {
  if (!spareParts || Object.keys(spareParts).length === 0) return '';
  return Object.entries(spareParts).map(([part, qty]) => `${part}: ${qty}`).join('; ');
}

/**
 * CSV column headers for ticket export
 */
const CSV_HEADERS = [
  'Ticket ID',
  'Product ID',
  'Type',
  'Maintenance Type',
  'Failure Type',
  'Status',
  'Technician Assigned',
  'Scheduled Start',
  'Scheduled End',
  'Estimated Duration (Hours)',
  'Actual Start',
  'Actual End',
  'Estimated Cost',
  'Actual Cost',
  'Spare Parts Planned',
  'Backup ID',
  'Created At',
  'Updated At'
];

const CSV_HEADERS_WITH_NOTES = [...CSV_HEADERS, 'Notes'];

/**
 * Converts a ticket to a CSV row array
 */
function ticketToCSVRow(ticket: MaintenanceTicket, includeNotes: boolean): unknown[] {
  const row = [
    ticket.ticket_id,
    ticket.product_id,
    ticket.type,
    ticket.maintenance_type,
    ticket.failure_type,
    ticket.status,
    ticket.technician_assigned,
    formatDateForExport(ticket.scheduled_start),
    formatDateForExport(ticket.scheduled_end),
    ticket.estimated_duration_hours,
    formatDateForExport(ticket.actual_start),
    formatDateForExport(ticket.actual_end),
    ticket.estimated_cost,
    ticket.actual_cost ?? '',
    formatSparePartsForExport(ticket.spare_parts_planned),
    ticket.backup_id ?? '',
    formatDateForExport(ticket.created_at),
    formatDateForExport(ticket.updated_at)
  ];

  if (includeNotes) {
    row.push(formatNotesForExport(ticket.notes));
  }

  return row;
}

/**
 * Generates CSV content from tickets
 */
export function generateCSV(tickets: MaintenanceTicket[], includeNotes: boolean = false): string {
  const headers = includeNotes ? CSV_HEADERS_WITH_NOTES : CSV_HEADERS;
  const headerRow = toCSVRow(headers);
  const dataRows = tickets.map((ticket) => toCSVRow(ticketToCSVRow(ticket, includeNotes)));

  return [headerRow, ...dataRows].join('\n');
}

/**
 * Creates a Blob from CSV content
 */
export function createCSVBlob(tickets: MaintenanceTicket[], includeNotes: boolean = false): Blob {
  const csvContent = generateCSV(tickets, includeNotes);
  return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
}

/**
 * Excel export functionality using xlsx library
 */
import * as XLSX from 'xlsx';

/**
 * Converts a ticket to an Excel row object
 */
function ticketToExcelRow(ticket: MaintenanceTicket, includeNotes: boolean): Record<string, unknown> {
  const row: Record<string, unknown> = {
    'Ticket ID': ticket.ticket_id,
    'Product ID': ticket.product_id,
    'Type': ticket.type,
    'Maintenance Type': ticket.maintenance_type,
    'Failure Type': ticket.failure_type,
    'Status': ticket.status,
    'Technician Assigned': ticket.technician_assigned,
    'Scheduled Start': formatDateForExport(ticket.scheduled_start),
    'Scheduled End': formatDateForExport(ticket.scheduled_end),
    'Estimated Duration (Hours)': ticket.estimated_duration_hours,
    'Actual Start': formatDateForExport(ticket.actual_start),
    'Actual End': formatDateForExport(ticket.actual_end),
    'Estimated Cost': ticket.estimated_cost,
    'Actual Cost': ticket.actual_cost ?? '',
    'Spare Parts Planned': formatSparePartsForExport(ticket.spare_parts_planned),
    'Backup ID': ticket.backup_id ?? '',
    'Created At': formatDateForExport(ticket.created_at),
    'Updated At': formatDateForExport(ticket.updated_at)
  };

  if (includeNotes) {
    row['Notes'] = formatNotesForExport(ticket.notes);
  }

  return row;
}

/**
 * Generates an Excel workbook from tickets
 */
export function generateExcel(tickets: MaintenanceTicket[], includeNotes: boolean = false): XLSX.WorkBook {
  const data = tickets.map((ticket) => ticketToExcelRow(ticket, includeNotes));
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths for better readability
  const columnWidths = [
    { wch: 15 }, // Ticket ID
    { wch: 12 }, // Product ID
    { wch: 15 }, // Type
    { wch: 15 }, // Maintenance Type
    { wch: 20 }, // Failure Type
    { wch: 12 }, // Status
    { wch: 20 }, // Technician Assigned
    { wch: 20 }, // Scheduled Start
    { wch: 20 }, // Scheduled End
    { wch: 12 }, // Estimated Duration
    { wch: 20 }, // Actual Start
    { wch: 20 }, // Actual End
    { wch: 15 }, // Estimated Cost
    { wch: 12 }, // Actual Cost
    { wch: 30 }, // Spare Parts
    { wch: 15 }, // Backup ID
    { wch: 20 }, // Created At
    { wch: 20 }, // Updated At
  ];

  if (includeNotes) {
    columnWidths.push({ wch: 50 }); // Notes
  }

  worksheet['!cols'] = columnWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Maintenance Tickets');

  return workbook;
}

/**
 * Creates a Blob from Excel workbook
 */
export function createExcelBlob(tickets: MaintenanceTicket[], includeNotes: boolean = false): Blob {
  const workbook = generateExcel(tickets, includeNotes);
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}


/**
 * PDF export functionality using jspdf library
 */
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generates a PDF document from tickets
 */
export function generatePDF(tickets: MaintenanceTicket[], includeNotes: boolean = false): jsPDF {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  // Add title
  doc.setFontSize(18);
  doc.text('Maintenance Tickets Report', 14, 15);

  // Add generation date
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
  doc.text(`Total Tickets: ${tickets.length}`, 14, 27);

  // Prepare table headers
  const headers = [
    'Ticket ID',
    'Product ID',
    'Type',
    'Status',
    'Technician',
    'Scheduled Start',
    'Duration (h)',
    'Est. Cost'
  ];

  if (includeNotes) {
    headers.push('Notes');
  }

  // Prepare table data
  const tableData = tickets.map((ticket) => {
    const row = [
      ticket.ticket_id,
      ticket.product_id,
      ticket.maintenance_type,
      ticket.status,
      ticket.technician_assigned,
      formatDateForExport(ticket.scheduled_start).substring(0, 10),
      String(ticket.estimated_duration_hours),
      `$${ticket.estimated_cost.toLocaleString()}`
    ];

    if (includeNotes) {
      const notesText = formatNotesForExport(ticket.notes);
      row.push(notesText.length > 50 ? `${notesText.substring(0, 47)  }...` : notesText);
    }

    return row;
  });

  // Generate table
  autoTable(doc, {
    head: [headers],
    body: tableData,
    startY: 32,
    styles: {
      fontSize: 8,
      cellPadding: 2
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 22 },
      2: { cellWidth: 22 },
      3: { cellWidth: 22 },
      4: { cellWidth: 30 },
      5: { cellWidth: 25 },
      6: { cellWidth: 18 },
      7: { cellWidth: 20 }
    }
  });

  // Add summary section at the end
  const finalY = (doc as any).lastAutoTable?.finalY || 32;

  if (finalY < 180) {
    doc.setFontSize(12);
    doc.text('Summary', 14, finalY + 10);
    doc.setFontSize(10);

    const statusCounts = tickets.reduce((acc, t) => {
      acc[t.status] = (acc[t.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const totalCost = tickets.reduce((sum, t) => sum + t.estimated_cost, 0);

    let summaryY = finalY + 18;
    Object.entries(statusCounts).forEach(([status, count]) => {
      doc.text(`${status}: ${count} tickets`, 14, summaryY);
      summaryY += 5;
    });
    doc.text(`Total Estimated Cost: $${totalCost.toLocaleString()}`, 14, summaryY);
  }

  return doc;
}

/**
 * Creates a Blob from PDF document
 */
export function createPDFBlob(tickets: MaintenanceTicket[], includeNotes: boolean = false): Blob {
  const doc = generatePDF(tickets, includeNotes);
  return doc.output('blob');
}

/**
 * Main export function that handles all formats
 */
export function exportTickets(
  tickets: MaintenanceTicket[],
  format: 'csv' | 'excel' | 'pdf',
  includeNotes: boolean = false
): Blob {
  switch (format) {
  case 'csv':
    return createCSVBlob(tickets, includeNotes);
  case 'excel':
    return createExcelBlob(tickets, includeNotes);
  case 'pdf':
    return createPDFBlob(tickets, includeNotes);
  default:
    throw new Error(`Unsupported export format: ${format}`);
  }
}

/**
 * Triggers a download of the exported file
 */
export function downloadExport(
  tickets: MaintenanceTicket[],
  format: 'csv' | 'excel' | 'pdf',
  includeNotes: boolean = false,
  filename?: string
): void {
  const blob = exportTickets(tickets, format, includeNotes);
  const timestamp = new Date().toISOString().split('T')[0];
  const extension = format === 'excel' ? 'xlsx' : format;
  const defaultFilename = `maintenance-tickets-${timestamp}.${extension}`;

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || defaultFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
