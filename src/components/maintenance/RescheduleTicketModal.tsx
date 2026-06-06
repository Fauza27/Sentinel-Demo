import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, AlertTriangle, RotateCcw } from 'lucide-react';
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
import { Calendar as CalendarComponent } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Label } from '../ui/label';
import type { MaintenanceTicket, RescheduleRequest, TechnicianAvailability } from '../../types/tickets';
import { ticketAPI } from '../../services/api/tickets';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

interface RescheduleTicketModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: MaintenanceTicket | null;
  onReschedule?: (ticket: MaintenanceTicket) => void;
}

interface FormData {
  new_scheduled_start: Date | undefined;
  new_scheduled_time: string;
  new_estimated_duration_hours: string;
  reason: string;
  new_technician_assigned?: string;
}

interface FormErrors {
  new_scheduled_start?: string;
  new_scheduled_time?: string;
  new_estimated_duration_hours?: string;
  reason?: string;
  new_technician_assigned?: string;
  general?: string;
}

export default function RescheduleTicketModal({
  open,
  onOpenChange,
  ticket,
  onReschedule
}: RescheduleTicketModalProps) {
  const [formData, setFormData] = useState<FormData>({
    new_scheduled_start: undefined,
    new_scheduled_time: '09:00',
    new_estimated_duration_hours: '',
    reason: '',
    new_technician_assigned: undefined
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [technicians, setTechnicians] = useState<TechnicianAvailability[]>([]);
  const [loadingTechnicians, setLoadingTechnicians] = useState(false);

  // Reset form when modal opens/closes or ticket changes
  useEffect(() => {
    if (!open || !ticket) {
      setFormData({
        new_scheduled_start: undefined,
        new_scheduled_time: '09:00',
        new_estimated_duration_hours: '',
        reason: '',
        new_technician_assigned: undefined
      });
      setErrors({});
      setTechnicians([]);
      return;
    }

    // Pre-populate with current ticket data
    const currentStart = new Date(ticket.scheduled_start);
    setFormData({
      new_scheduled_start: currentStart,
      new_scheduled_time: format(currentStart, 'HH:mm'),
      new_estimated_duration_hours: ticket.estimated_duration_hours.toString(),
      reason: '',
      new_technician_assigned: ticket.technician_assigned
    });
  }, [open, ticket]);

  // Load technicians when date/time changes
  useEffect(() => {
    if (formData.new_scheduled_start && formData.new_scheduled_time && formData.new_estimated_duration_hours) {
      loadTechnicians();
    }
  }, [formData.new_scheduled_start, formData.new_scheduled_time, formData.new_estimated_duration_hours]);

  const loadTechnicians = async () => {
    if (!formData.new_scheduled_start || !formData.new_scheduled_time || !formData.new_estimated_duration_hours) return;

    setLoadingTechnicians(true);
    try {
      const startDateTime = new Date(formData.new_scheduled_start);
      const timeParts = formData.new_scheduled_time.split(':');
      startDateTime.setHours(
        parseInt(timeParts[0] || '0'),
        parseInt(timeParts[1] || '0')
      );

      const endDateTime = new Date(startDateTime.getTime() +
        parseFloat(formData.new_estimated_duration_hours) * 60 * 60 * 1000);

      const availableTechnicians = await ticketAPI.getTechnicianAvailability(
        startDateTime.toISOString().split('T')[0],
        endDateTime.toISOString().split('T')[0]
      );

      setTechnicians(availableTechnicians);
    } catch (error) {
      console.error('Failed to load technicians:', error);
      setTechnicians([]);
    } finally {
      setLoadingTechnicians(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Date validation
    if (!formData.new_scheduled_start) {
      newErrors.new_scheduled_start = 'New scheduled date is required';
    } else if (formData.new_scheduled_start < new Date()) {
      newErrors.new_scheduled_start = 'New scheduled date cannot be in the past';
    }

    // Time validation
    if (!formData.new_scheduled_time) {
      newErrors.new_scheduled_time = 'New scheduled time is required';
    }

    // Duration validation
    if (!formData.new_estimated_duration_hours) {
      newErrors.new_estimated_duration_hours = 'New estimated duration is required';
    } else {
      const duration = parseFloat(formData.new_estimated_duration_hours);
      if (isNaN(duration) || duration <= 0) {
        newErrors.new_estimated_duration_hours = 'Duration must be a positive number';
      }
    }

    // Reason validation
    if (!formData.reason.trim()) {
      newErrors.reason = 'Reason for rescheduling is required';
    } else if (formData.reason.trim().length < 10) {
      newErrors.reason = 'Reason must be at least 10 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ticket || !validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      // Combine date and time
      const newScheduledDateTime = new Date(formData.new_scheduled_start!);
      const timeParts = formData.new_scheduled_time.split(':');
      newScheduledDateTime.setHours(
        parseInt(timeParts[0] || '0'),
        parseInt(timeParts[1] || '0')
      );

      const requestData: RescheduleRequest = {
        new_scheduled_start: newScheduledDateTime.toISOString(),
        new_estimated_duration_hours: parseFloat(formData.new_estimated_duration_hours),
        reason: formData.reason.trim(),
        new_technician_assigned: formData.new_technician_assigned || undefined
      };

      const rescheduledTicket = await ticketAPI.rescheduleTicket(ticket.ticket_id, requestData);

      onReschedule?.(rescheduledTicket);
      onOpenChange(false);
    } catch (error: any) {
      console.error('Failed to reschedule ticket:', error);
      setErrors({
        general: error.message || 'Failed to reschedule ticket. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!ticket) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5" />
            Reschedule Maintenance Ticket
          </DialogTitle>
          <DialogDescription>
            Reschedule ticket {ticket.ticket_id} for {ticket.product_id}.
            This will rollback the previous simulation and create a new one.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-md">
              {errors.general}
            </div>
          )}

          {/* Warning Message */}
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-md">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5" />
              <div className="text-sm text-amber-300">
                <p className="font-medium mb-1">Important: Rollback Process</p>
                <p>
                  Rescheduling this ticket will automatically rollback the previous simulation
                  and restore the original sensor data. A new simulation will then be run with
                  the updated schedule, and a new backup will be created.
                </p>
              </div>
            </div>
          </div>

          {/* Current Schedule Info */}
          <div className="p-4 bg-muted/50 border border-border rounded-md">
            <h4 className="font-medium text-foreground mb-2">Current Schedule</h4>
            <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
              <div>
                <span className="font-medium">Date:</span> {format(new Date(ticket.scheduled_start), 'PPP')}
              </div>
              <div>
                <span className="font-medium">Time:</span> {format(new Date(ticket.scheduled_start), 'HH:mm')}
              </div>
              <div>
                <span className="font-medium">Duration:</span> {ticket.estimated_duration_hours}h
              </div>
              <div>
                <span className="font-medium">Technician:</span> {ticket.technician_assigned}
              </div>
            </div>
          </div>

          {/* New Scheduled Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                New Scheduled Date *
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !formData.new_scheduled_start && 'text-muted-foreground',
                      errors.new_scheduled_start && 'border-red-500'
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {formData.new_scheduled_start ? (
                      format(formData.new_scheduled_start, 'PPP')
                    ) : (
                      <span>Pick a new date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={formData.new_scheduled_start}
                    onSelect={(date) => setFormData((prev) => ({ ...prev, new_scheduled_start: date }))}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.new_scheduled_start && (
                <p className="text-sm text-red-400">{errors.new_scheduled_start}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="new_scheduled_time" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                New Scheduled Time *
              </Label>
              <Input
                id="new_scheduled_time"
                type="time"
                value={formData.new_scheduled_time}
                onChange={(e) => setFormData((prev) => ({ ...prev, new_scheduled_time: e.target.value }))}
                className={errors.new_scheduled_time ? 'border-red-500' : ''}
              />
              {errors.new_scheduled_time && (
                <p className="text-sm text-red-400">{errors.new_scheduled_time}</p>
              )}
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label htmlFor="new_estimated_duration_hours" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              New Duration (hours) *
            </Label>
            <Input
              id="new_estimated_duration_hours"
              type="number"
              step="0.5"
              min="0.1"
              value={formData.new_estimated_duration_hours}
              onChange={(e) => setFormData((prev) => ({ ...prev, new_estimated_duration_hours: e.target.value }))}
              placeholder="e.g., 2.5"
              className={errors.new_estimated_duration_hours ? 'border-red-500' : ''}
            />
            {errors.new_estimated_duration_hours && (
              <p className="text-sm text-red-400">{errors.new_estimated_duration_hours}</p>
            )}
          </div>

          {/* Technician Reassignment */}
          <div className="space-y-2">
            <Label htmlFor="new_technician_assigned" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Reassign Technician (Optional)
            </Label>
            <Select
              value={formData.new_technician_assigned || ''}
              onValueChange={(value) => setFormData((prev) => ({
                ...prev,
                new_technician_assigned: value || undefined
              }))}
              disabled={loadingTechnicians}
            >
              <SelectTrigger className={errors.new_technician_assigned ? 'border-red-500' : ''}>
                <SelectValue placeholder={
                  loadingTechnicians
                    ? 'Loading technicians...'
                    : `Keep current: ${ticket.technician_assigned}`
                } />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Keep current technician ({ticket.technician_assigned})</SelectItem>
                {technicians.map((tech) => (
                  <SelectItem key={tech.name} value={tech.name} disabled={!tech.available}>
                    <div className="flex items-center justify-between w-full">
                      <span>{tech.name}</span>
                      <span className={`ml-2 text-xs ${tech.available ? 'text-green-400' : 'text-red-400'}`}>
                        {tech.available ? 'Available' : 'Busy'}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.new_technician_assigned && (
              <p className="text-sm text-red-400">{errors.new_technician_assigned}</p>
            )}
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Rescheduling *</Label>
            <textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData((prev) => ({ ...prev, reason: e.target.value }))}
              placeholder="Please provide a detailed reason for rescheduling this maintenance..."
              className={cn(
                'w-full min-h-[100px] px-3 py-2 border border-input bg-background text-foreground rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring',
                errors.reason && 'border-red-500'
              )}
            />
            {errors.reason && (
              <p className="text-sm text-red-400">{errors.reason}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Minimum 10 characters required
            </p>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Rescheduling...
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4" />
                  Reschedule Ticket
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}