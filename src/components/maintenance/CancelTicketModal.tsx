import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, RotateCcw, CheckCircle, Copy, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import type { MaintenanceTicket, CancelTicketResult } from '../../types/tickets';
import { ticketAPI } from '../../services/api/tickets';

interface CancelTicketModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: MaintenanceTicket | null;
  onCancel?: (result: CancelTicketResult) => void;
}

interface CancelForm {
  reason: string;
  cancelled_by: string;
}

interface FormErrors {
  reason?: string;
  cancelled_by?: string;
  general?: string;
}

interface SuccessState {
  result: CancelTicketResult;
  copiedBackupId: boolean;
}

export default function CancelTicketModal({
  open,
  onOpenChange,
  ticket,
  onCancel
}: CancelTicketModalProps) {
  const [formData, setFormData] = useState<CancelForm>({
    reason: '',
    cancelled_by: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successState, setSuccessState] = useState<SuccessState | null>(null);

  // Reset form when modal opens/closes or ticket changes
  useEffect(() => {
    if (!open || !ticket) {
      setFormData({
        reason: '',
        cancelled_by: ''
      });
      setErrors({});
      setSuccessState(null);
    }
  }, [open, ticket]);

  // Check if cancel option should be visible
  const shouldShowCancelOption = (ticket: MaintenanceTicket | null): boolean => {
    return ticket?.status === 'Scheduled';
  };

  // Don't render if ticket is null or not scheduled
  if (!ticket || !shouldShowCancelOption(ticket)) {
    return null;
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Reason validation
    if (!formData.reason.trim()) {
      newErrors.reason = 'Cancellation reason is required';
    } else if (formData.reason.trim().length < 10) {
      newErrors.reason = 'Reason must be at least 10 characters long';
    }

    // Cancelled by validation
    if (!formData.cancelled_by.trim()) {
      newErrors.cancelled_by = 'Cancelled by field is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Additional check to ensure ticket is still Scheduled
    if (ticket.status !== 'Scheduled') {
      setErrors({
        general: 'Cannot cancel ticket: ticket status is not Scheduled'
      });
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const result = await ticketAPI.cancelTicket(
        ticket.ticket_id,
        formData.reason.trim(),
        formData.cancelled_by.trim()
      );

      // Show success state with restored_data info before closing
      setSuccessState({ result, copiedBackupId: false });

      // Pass complete cancel result to callback
      onCancel?.(result);
    } catch (error: any) {
      console.error('Failed to cancel ticket:', error);
      setErrors({
        general: error.message || 'Failed to cancel ticket. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyBackupId = () => {
    if (successState?.result.restored_data.backup_id) {
      navigator.clipboard.writeText(successState.result.restored_data.backup_id);
      setSuccessState((prev) => prev ? { ...prev, copiedBackupId: true } : null);
      setTimeout(() => {
        setSuccessState((prev) => prev ? { ...prev, copiedBackupId: false } : null);
      }, 2000);
    }
  };

  const handleCloseAfterSuccess = () => {
    setSuccessState(null);
    onOpenChange(false);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  // Render success state with restored_data info
  if (successState) {
    return (
      <Dialog open={open} onOpenChange={handleCloseAfterSuccess}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              Ticket Cancelled Successfully
            </DialogTitle>
            <DialogDescription>
              Ticket {successState.result.ticket_id} has been cancelled
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Success Message */}
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-md">
              <div className="flex items-start gap-3">
                <RotateCcw className="h-5 w-5 text-green-400 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-green-300 mb-1">
                    Data Restoration Complete
                  </p>
                  <p className="text-green-300/80">
                    {successState.result.restored_data.message || 'Sensor data has been restored to its original state.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Cancellation Details */}
            <div className="bg-muted/50 p-3 rounded-md space-y-2 border border-border">
              <h4 className="font-medium text-foreground">Cancellation Details</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <div className="flex justify-between">
                  <span>Ticket ID:</span>
                  <span className="font-medium text-foreground">{successState.result.ticket_id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Product ID:</span>
                  <span className="font-medium text-foreground">{successState.result.product_id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cancelled By:</span>
                  <span className="font-medium text-foreground">{successState.result.cancelled_by}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cancelled At:</span>
                  <span className="font-medium text-foreground">
                    {new Date(successState.result.cancelled_at).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Backup ID for Audit Reference */}
            {successState.result.restored_data.backup_id && (
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-md p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-300">Backup ID (for audit reference)</p>
                    <p className="text-xs text-blue-300/70 font-mono mt-1">
                      {successState.result.restored_data.backup_id}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyBackupId}
                    className="text-blue-300 hover:text-blue-200"
                  >
                    {successState.copiedBackupId ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Close Button */}
            <div className="flex justify-end pt-2">
              <Button
                type="button"
                onClick={handleCloseAfterSuccess}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Cancel Maintenance Ticket
          </DialogTitle>
          <DialogDescription>
            Cancel ticket {ticket.ticket_id} for {ticket.product_id}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.general && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-md flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              {errors.general}
            </div>
          )}

          {/* Warning Message */}
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-md">
            <div className="flex items-start gap-3">
              <RotateCcw className="h-5 w-5 text-yellow-400 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-yellow-300 mb-1">
                  Data Restoration Warning
                </p>
                <p className="text-yellow-300/80">
                  Cancelling this ticket will restore the sensor data to its original state
                  before the maintenance was scheduled. This action cannot be undone.
                </p>
              </div>
            </div>
          </div>

          {/* Ticket Information */}
          <div className="bg-muted/50 p-3 rounded-md space-y-2 border border-border">
            <h4 className="font-medium text-foreground">Ticket Details</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <div className="flex justify-between">
                <span>Ticket ID:</span>
                <span className="font-medium text-foreground">{ticket.ticket_id}</span>
              </div>
              <div className="flex justify-between">
                <span>Product ID:</span>
                <span className="font-medium text-foreground">{ticket.product_id}</span>
              </div>
              <div className="flex justify-between">
                <span>Technician:</span>
                <span className="font-medium text-foreground">{ticket.technician_assigned}</span>
              </div>
              <div className="flex justify-between">
                <span>Scheduled:</span>
                <span className="font-medium text-foreground">
                  {new Date(ticket.scheduled_start).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Cancellation Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-sm font-medium">
              Cancellation Reason *
            </Label>
            <textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData((prev) => ({ ...prev, reason: e.target.value }))}
              placeholder="Please provide a detailed reason for cancelling this maintenance ticket..."
              className={`w-full min-h-[80px] px-3 py-2 border bg-background text-foreground rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring ${
                errors.reason ? 'border-red-500' : 'border-input'
              }`}
            />
            {errors.reason && (
              <p className="text-sm text-red-400">{errors.reason}</p>
            )}
          </div>

          {/* Cancelled By */}
          <div className="space-y-2">
            <Label htmlFor="cancelled_by" className="text-sm font-medium">
              Cancelled By *
            </Label>
            <Input
              id="cancelled_by"
              value={formData.cancelled_by}
              onChange={(e) => setFormData((prev) => ({ ...prev, cancelled_by: e.target.value }))}
              placeholder="Enter your name or ID"
              className={errors.cancelled_by ? 'border-red-500' : ''}
            />
            {errors.cancelled_by && (
              <p className="text-sm text-red-400">{errors.cancelled_by}</p>
            )}
          </div>

          {/* Confirmation Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Keep Ticket
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={isSubmitting}
              className="flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Cancelling...
                </>
              ) : (
                <>
                  <X className="h-4 w-4" />
                  Cancel Ticket
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}