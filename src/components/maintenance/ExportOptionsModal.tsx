import React, { useState, useEffect, useCallback } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import { Button } from '../ui/button';
import type { TicketFilters } from '../../types/tickets';
import { generateCSV } from '../../utils/tickets/export';
import { ticketAPI } from '../../services/api/tickets';

interface ExportOptionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters?: Partial<TicketFilters>;
  onExport?: (result: { success: boolean; filename?: string; ticketCount?: number }) => void;
}

export default function ExportOptionsModal({
  open,
  onOpenChange,
  filters,
  onExport
}: ExportOptionsModalProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [isLoadingCount, setIsLoadingCount] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalTicketCount, setTotalTicketCount] = useState<number | null>(null);
  const [loadedCount, setLoadedCount] = useState(0);

  // Fetch total ticket count when modal opens
  const fetchTotalCount = useCallback(async () => {
    if (!open) return;

    setIsLoadingCount(true);
    setError(null);

    try {
      // Fetch first page with minimal data to get total count
      const result = await ticketAPI.getTickets({
        ...filters,
        page: 1,
        limit: 1,
        sort_by: filters?.sort_by || 'created_at',
        sort_order: filters?.sort_order || 'desc'
      });

      setTotalTicketCount(result.pagination.total_items);
    } catch {
      setError('Failed to fetch ticket count.');
      setTotalTicketCount(null);
    } finally {
      setIsLoadingCount(false);
    }
  }, [open, filters]);

  useEffect(() => {
    if (open) {
      fetchTotalCount();
    } else {
      // Reset state when modal closes
      setError(null);
      setIsExporting(false);
      setTotalTicketCount(null);
      setLoadedCount(0);
    }
  }, [open, fetchTotalCount]);

  // Handle progress updates during export
  const handleProgress = useCallback((loaded: number) => {
    setLoadedCount(loaded);
  }, []);

  // Export all tickets
  const handleExport = async () => {
    setIsExporting(true);
    setError(null);
    setLoadedCount(0);

    try {
      // Fetch all tickets matching filters
      const { tickets, totalCount } = await ticketAPI.getAllTicketsForExport(
        filters || {},
        handleProgress
      );

      if (!tickets || tickets.length === 0) {
        setError('No tickets to export.');
        setIsExporting(false);
        return;
      }

      const csvContent = generateCSV(tickets, false);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `maintenance-tickets-${timestamp}.csv`;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      onExport?.({ success: true, filename, ticketCount: totalCount });
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || 'Failed to export.');
      onExport?.({ success: false });
    } finally {
      setIsExporting(false);
    }
  };

  // Calculate progress percentage
  const progressPercentage = totalTicketCount && totalTicketCount > 0
    ? Math.round((loadedCount / totalTicketCount) * 100)
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export to CSV
          </DialogTitle>
          <DialogDescription>
            Export all tickets matching your current filters to CSV file.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-md">
              {error}
            </div>
          )}

          {/* Total ticket count display */}
          <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-md">
            <div className="flex items-center gap-2 text-blue-300">
              <FileText className="h-4 w-4" />
              {isLoadingCount ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading ticket count...
                </span>
              ) : (
                <span className="font-medium">
                  {totalTicketCount !== null ? `${totalTicketCount} tickets` : 'Unable to load count'}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              All tickets matching current filters will be exported
            </p>
          </div>

          {/* Progress indicator during export */}
          {isExporting && totalTicketCount && totalTicketCount > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Fetching tickets...</span>
                <span className="font-medium">{loadedCount} / {totalTicketCount}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isExporting}>
              Cancel
            </Button>
            <Button
              onClick={handleExport}
              disabled={isExporting || isLoadingCount || totalTicketCount === null || totalTicketCount === 0}
            >
              {isExporting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Exporting...
                </span>
              ) : (
                'Download CSV'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
