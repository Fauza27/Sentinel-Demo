import React, { useState, useEffect } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import type { MaintenanceTicket } from '../../types/tickets';
import { ticketAPI } from '../../services/api/tickets';
import { cn } from '../../lib/utils';

interface DeleteConfirmationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: MaintenanceTicket | null;
  onDelete?: (result: { success: boolean }) => void;
}

const STATUS_COLORS = {
  'Scheduled': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'In Progress': 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  'Completed': 'bg-green-500/20 text-green-300 border-green-500/30',
  'Cancelled': 'bg-red-500/20 text-red-300 border-red-500/30'
} as const;

const MAINTENANCE_TYPE_COLORS = {
  'Preventive': 'bg-blue-500/20 text-blue-300',
  'Corrective': 'bg-orange-500/20 text-orange-300',
  'Emergency': 'bg-red-500/20 text-red-300'
} as const;

export default function DeleteConfirmationModal({
  open,
  onOpenChange,
  ticket,
  onDelete
}: DeleteConfirmationModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset state when modal opens/closes or ticket changes
  useEffect(() => {
    if (!open || !ticket) {
      setError(null);
      setIsDeleting(false);
    }
  }, [open, ticket]);

  if (!ticket) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);

    try {
      const result = await ticketAPI.deleteTicket(ticket.ticket_id);
      onDelete?.(result);
      onOpenChange(false);
    } catch (error: any) {
      console.error('Failed to delete ticket:', error);
      setError(error.message || 'Failed to delete ticket. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Delete Maintenance Ticket
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. The ticket will be permanently removed from the database.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-md flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              {error}
            </div>
          )}

          {/* Warning Message */}
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-md">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-red-300 mb-1">
                  Permanent Deletion Warning
                </p>
                <p className="text-red-300/80">
                  This ticket and all associated data will be permanently deleted from the database.
                  This action cannot be undone and the data cannot be recovered.
                </p>
              </div>
            </div>
          </div>

          {/* Ticket Information */}
          <div className="bg-muted/50 p-4 rounded-md space-y-3 border border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-foreground">Ticket to Delete</h4>
              <div className="flex items-center gap-2">
                <Badge className={cn('border text-xs', STATUS_COLORS[ticket.status])}>
                  {ticket.status}
                </Badge>
                <Badge className={cn('text-xs', MAINTENANCE_TYPE_COLORS[ticket.maintenance_type])}>
                  {ticket.maintenance_type}
                </Badge>
              </div>
            </div>

            <div className="text-sm text-muted-foreground space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="font-medium">Ticket ID:</span>
                  <div className="text-foreground">{ticket.ticket_id}</div>
                </div>
                <div>
                  <span className="font-medium">Product ID:</span>
                  <div className="text-foreground">{ticket.product_id}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="font-medium">Technician:</span>
                  <div className="text-foreground">{ticket.technician_assigned}</div>
                </div>
                <div>
                  <span className="font-medium">Type:</span>
                  <div className="text-foreground">{ticket.type}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="font-medium">Scheduled:</span>
                  <div className="text-foreground">{formatDateTime(ticket.scheduled_start)}</div>
                </div>
                <div>
                  <span className="font-medium">Cost:</span>
                  <div className="text-foreground">{formatCurrency(ticket.estimated_cost)}</div>
                </div>
              </div>

              {ticket.failure_type && (
                <div>
                  <span className="font-medium">Failure Type:</span>
                  <div className="text-foreground">{ticket.failure_type}</div>
                </div>
              )}

              {ticket.notes.length > 0 && (
                <div>
                  <span className="font-medium">Notes:</span>
                  <div className="text-foreground">{ticket.notes.length} note(s) attached</div>
                </div>
              )}
            </div>
          </div>

          {/* Confirmation Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex items-center gap-2"
            >
              {isDeleting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Ticket
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}