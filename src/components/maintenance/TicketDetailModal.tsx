import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  User,
  Wrench,
  DollarSign,
  Package,
  FileText,
  Edit3,
  X,
  CheckCircle,
  AlertCircle,
  Play
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';
import { useIsMobile } from '@/hooks/useMobile';
import type { MaintenanceTicket, TicketStatus } from '../../types/tickets';
import { ticketAPI } from '../../services/api/tickets';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

interface TicketDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: MaintenanceTicket | null;
  onUpdate?: (ticket: MaintenanceTicket) => void;
  onCancel?: (ticketId: string) => void;
  onReschedule?: (ticketId: string) => void;
}

interface StatusUpdateForm {
  status: TicketStatus;
  notes: string;
}

interface AddNoteForm {
  note: string;
}

const STATUS_COLORS: Record<TicketStatus, string> = {
  'Scheduled': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'In Progress': 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  'Completed': 'bg-green-500/20 text-green-300 border-green-500/30',
  'Cancelled': 'bg-red-500/20 text-red-300 border-red-500/30'
};

const STATUS_ICONS: Record<TicketStatus, React.ReactNode> = {
  'Scheduled': <Calendar className="h-3 w-3" />,
  'In Progress': <Play className="h-3 w-3" />,
  'Completed': <CheckCircle className="h-3 w-3" />,
  'Cancelled': <X className="h-3 w-3" />
};

const MAINTENANCE_TYPE_COLORS = {
  'Preventive': 'bg-blue-500/20 text-blue-300',
  'Corrective': 'bg-orange-500/20 text-orange-300',
  'Emergency': 'bg-red-500/20 text-red-300'
};

export default function TicketDetailModal({
  open,
  onOpenChange,
  ticket,
  onUpdate,
  onCancel,
  onReschedule
}: TicketDetailModalProps) {
  const isMobile = useIsMobile();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [showStatusUpdate, setShowStatusUpdate] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);

  const [statusUpdateForm, setStatusUpdateForm] = useState<StatusUpdateForm>({
    status: ticket?.status || 'Scheduled',
    notes: ''
  });

  const [addNoteForm, setAddNoteForm] = useState<AddNoteForm>({
    note: ''
  });

  const [error, setError] = useState<string | null>(null);

  // Reset forms when modal opens/closes or ticket changes
  useEffect(() => {
    if (ticket) {
      setStatusUpdateForm({
        status: ticket.status,
        notes: ''
      });
      setAddNoteForm({ note: '' });
    }
    setError(null);
    setShowStatusUpdate(false);
    setShowAddNote(false);
  }, [ticket, open]);

  if (!ticket) return null;

  const canUpdateStatus = (currentStatus: TicketStatus, newStatus: TicketStatus): boolean => {
    const validTransitions: Record<TicketStatus, TicketStatus[]> = {
      'Scheduled': ['In Progress', 'Cancelled'],
      'In Progress': ['Completed', 'Cancelled'],
      'Completed': [],
      'Cancelled': []
    };
    return validTransitions[currentStatus]?.includes(newStatus) || false;
  };

  const getAvailableStatuses = (currentStatus: TicketStatus): TicketStatus[] => {
    const validTransitions: Record<TicketStatus, TicketStatus[]> = {
      'Scheduled': ['In Progress', 'Cancelled'],
      'In Progress': ['Completed', 'Cancelled'],
      'Completed': [],
      'Cancelled': []
    };
    return validTransitions[currentStatus] || [];
  };

  const handleStatusUpdate = async () => {
    if (!canUpdateStatus(ticket.status, statusUpdateForm.status)) {
      setError('Invalid status transition');
      return;
    }

    setIsUpdatingStatus(true);
    setError(null);

    try {
      const updatedTicket = await ticketAPI.updateTicketStatus(
        ticket.ticket_id,
        statusUpdateForm.status,
        statusUpdateForm.notes || undefined
      );

      onUpdate?.(updatedTicket);
      setShowStatusUpdate(false);
      setStatusUpdateForm({ status: updatedTicket.status, notes: '' });
    } catch (error: any) {
      console.error('Failed to update status:', error);
      setError(error.message || 'Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddNote = async () => {
    if (!addNoteForm.note.trim()) {
      setError('Note cannot be empty');
      return;
    }

    setIsAddingNote(true);
    setError(null);

    try {
      const updatedTicket = await ticketAPI.addTicketNote(
        ticket.ticket_id,
        addNoteForm.note.trim()
      );

      onUpdate?.(updatedTicket);
      setShowAddNote(false);
      setAddNoteForm({ note: '' });
    } catch (error: any) {
      console.error('Failed to add note:', error);
      setError(error.message || 'Failed to add note');
    } finally {
      setIsAddingNote(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDateTime = (dateString: string | undefined | null) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      return format(date, 'PPp');
    } catch {
      return '-';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(
        'max-w-4xl max-h-[90vh] overflow-y-auto',
        isMobile && 'w-[95vw] max-w-[95vw] h-[95vh] max-h-[95vh] p-4'
      )}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base md:text-lg">
            <Wrench className="h-4 w-4 md:h-5 md:w-5" />
            <span className="truncate">Ticket Detail - {ticket.ticket_id}</span>
          </DialogTitle>
          <DialogDescription className="text-sm">
            View and manage maintenance ticket information
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-md flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="space-y-6">
          {/* Ticket Info Section */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base md:text-lg font-semibold">Ticket Information</h3>
                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
                  <Badge className={cn('border text-xs', STATUS_COLORS[ticket.status])}>
                    {STATUS_ICONS[ticket.status]}
                    <span className="ml-1">{ticket.status}</span>
                  </Badge>
                  <Badge className={cn('text-xs', MAINTENANCE_TYPE_COLORS[ticket.maintenance_type])}>
                    {ticket.maintenance_type}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Product ID:</span>
                  <span className="font-medium">{ticket.product_id}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Type:</span>
                  <span className="font-medium">{ticket.type}</span>
                </div>

                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Failure Type:</span>
                  <span className="font-medium">{ticket.failure_type}</span>
                </div>

                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Technician:</span>
                  <span className="font-medium">{ticket.technician_assigned}</span>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <h3 className="text-base md:text-lg font-semibold">Schedule & Cost</h3>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Scheduled:</span>
                  <span className="font-medium">{formatDateTime(ticket.scheduled_start)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Duration:</span>
                  <span className="font-medium">{ticket.estimated_duration_hours?.toFixed(1) || 0}h</span>
                </div>

                {ticket.actual_start && (
                  <div className="flex items-center gap-2">
                    <Play className="h-4 w-4 text-green-400" />
                    <span className="text-sm text-muted-foreground">Started:</span>
                    <span className="font-medium">{formatDateTime(ticket.actual_start)}</span>
                  </div>
                )}

                {ticket.actual_end && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                    <span className="text-sm text-muted-foreground">Completed:</span>
                    <span className="font-medium">{formatDateTime(ticket.actual_end)}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Estimated Cost:</span>
                  <span className="font-medium">{formatCurrency(ticket.estimated_cost)}</span>
                </div>

                {ticket.actual_cost && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-400" />
                    <span className="text-sm text-muted-foreground">Actual Cost:</span>
                    <span className="font-medium">{formatCurrency(ticket.actual_cost)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Spare Parts Section */}
          {ticket.spare_parts_planned && Object.keys(ticket.spare_parts_planned).length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Package className="h-5 w-5" />
                Spare Parts
              </h3>
              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(ticket.spare_parts_planned).map(([part, quantity]) => (
                    <div key={part} className="flex justify-between">
                      <span className="text-foreground">{part}</span>
                      <span className="font-medium text-foreground">x{quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Status Update Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Status Management</h3>
              {getAvailableStatuses(ticket.status).length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowStatusUpdate(!showStatusUpdate)}
                  className="flex items-center gap-2"
                >
                  <Edit3 className="h-4 w-4" />
                  Update Status
                </Button>
              )}
            </div>

            {showStatusUpdate && (
              <div className="bg-muted/50 p-4 rounded-lg space-y-4 border border-border">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="new_status">New Status</Label>
                    <Select
                      value={statusUpdateForm.status}
                      onValueChange={(value) => setStatusUpdateForm((prev) => ({ ...prev, status: value as TicketStatus }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableStatuses(ticket.status).map((status) => (
                          <SelectItem key={status} value={status}>
                            <div className="flex items-center gap-2">
                              {STATUS_ICONS[status]}
                              {status}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status_notes">Notes (Optional)</Label>
                    <Input
                      id="status_notes"
                      value={statusUpdateForm.notes}
                      onChange={(e) => setStatusUpdateForm((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Add a note about this status change..."
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowStatusUpdate(false)}
                    disabled={isUpdatingStatus}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleStatusUpdate}
                    disabled={isUpdatingStatus || !canUpdateStatus(ticket.status, statusUpdateForm.status)}
                  >
                    {isUpdatingStatus ? 'Updating...' : 'Update Status'}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Notes Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Notes ({ticket.notes?.length || 0})
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddNote(!showAddNote)}
                className="flex items-center gap-2"
              >
                <Edit3 className="h-4 w-4" />
                Add Note
              </Button>
            </div>

            {showAddNote && (
              <div className="bg-muted/50 p-4 rounded-lg space-y-4 border border-border">
                <div className="space-y-2">
                  <Label htmlFor="new_note">Add Note</Label>
                  <textarea
                    id="new_note"
                    value={addNoteForm.note}
                    onChange={(e) => setAddNoteForm({ note: e.target.value })}
                    placeholder="Enter your note here..."
                    className="w-full min-h-[80px] px-3 py-2 border border-input bg-background text-foreground rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowAddNote(false)}
                    disabled={isAddingNote}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddNote}
                    disabled={isAddingNote || !addNoteForm.note.trim()}
                  >
                    {isAddingNote ? 'Adding...' : 'Add Note'}
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {(!ticket.notes || ticket.notes.length === 0) ? (
                <p className="text-muted-foreground text-center py-4">No notes available</p>
              ) : (
                ticket.notes.map((note, index) => (
                  <div key={index} className="bg-muted/30 border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm text-foreground">{note.user || 'System'}</span>
                      <span className="text-xs text-muted-foreground">{formatDateTime(note.timestamp)}</span>
                    </div>
                    <p className="text-sm text-foreground">{note.note}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className={cn(
            'pt-4 border-t',
            isMobile ? 'grid grid-cols-2 gap-2' : 'flex flex-wrap gap-3'
          )}>
            {/* Reschedule Button - Only for Scheduled tickets */}
            {ticket.status === 'Scheduled' && (
              <Button
                variant="outline"
                onClick={() => onReschedule?.(ticket.ticket_id)}
                className="flex items-center gap-2"
              >
                <Calendar className="h-4 w-4" />
                Reschedule
              </Button>
            )}

            {/* Cancel Button - Only for Scheduled tickets */}
            {/* Only scheduled tickets can be cancelled (restores sensor data via cancel endpoint) */}
            {ticket.status === 'Scheduled' && (
              <Button
                variant="destructive"
                onClick={() => onCancel?.(ticket.ticket_id)}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                Cancel Ticket
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}