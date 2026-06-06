import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Wrench, DollarSign, Package, Plus, Loader2, CheckCircle2 } from 'lucide-react';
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
import { RequiredFieldsLegend } from '../ui/required-fields-legend';
import { useIsMobile } from '@/hooks/useMobile';
import type { CreateTicketRequest, MaintenanceType, TechnicianAvailability } from '../../types/tickets';
import { ticketAPI } from '../../services/api/tickets';
import { isValidProductId, isValidDuration } from '../../utils/tickets/validation';
import { FALLBACK_TECHNICIANS } from '../../constants/fallbackData';
import { cn } from '../../lib/utils';
import { format, startOfDay, isToday } from 'date-fns';

export const getAvailableTimeOptions = (selectedDate: Date | undefined): string[] => {
  const allTimes: string[] = [];

  // Generate all time options in 30-minute increments (00:00 to 23:30)
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      allTimes.push(timeStr);
    }
  }

  // If no date selected or date is in the future, return all times
  if (!selectedDate || !isToday(selectedDate)) {
    return allTimes;
  }

  // For today, filter to only show times after the current time
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  return allTimes.filter((time) => {
    const [hourStr, minuteStr] = time.split(':');
    const hour = parseInt(hourStr || '0', 10);
    const minute = parseInt(minuteStr || '0', 10);

    // Include times that are after the current time
    if (hour > currentHour) return true;
    if (hour === currentHour && minute > currentMinute) return true;
    return false;
  });
};

// Interface for machine suggestions from API
interface MachineSuggestion {
  product_id: string;
  type: string;
}

interface CreateTicketModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate?: (ticket: any) => void;
}

interface FormData {
  product_id: string;
  maintenance_type: MaintenanceType | '';
  failure_type: string;
  technician_assigned: string;
  scheduled_start: Date | undefined;
  scheduled_time: string;
  estimated_duration_hours: string;
  estimated_cost: string;
  notes: string;
}

interface FormErrors {
  product_id?: string;
  maintenance_type?: string;
  failure_type?: string;
  technician_assigned?: string;
  scheduled_start?: string;
  scheduled_time?: string;
  estimated_duration_hours?: string;
  estimated_cost?: string;
  general?: string;
}

const MAINTENANCE_TYPES: MaintenanceType[] = ['Preventive', 'Corrective', 'Emergency'];

export const DURATION_OPTIONS = [0.5, 1, 1.5, 2, 2.5, 3];

const FAILURE_TYPES = [
  'Power Failure',
  'Heat Dissipation',
  'Mechanical Wear',
  'Electrical Issue',
  'Software Malfunction',
  'Sensor Failure',
  'Hydraulic Leak',
  'Belt Replacement',
  'Filter Replacement',
  'Calibration Required'
];

// Static fallback suggestions for when API fails
const FALLBACK_PRODUCT_ID_SUGGESTIONS = [
  'PUMP-001', 'PUMP-002', 'CONV-001', 'CONV-002',
  'MOTOR-001', 'MOTOR-002', 'SENSOR-001', 'SENSOR-002',
  'VALVE-001', 'VALVE-002', 'TANK-001', 'TANK-002'
];

export default function CreateTicketModal({ open, onOpenChange, onCreate }: CreateTicketModalProps) {
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState<FormData>({
    product_id: '',
    maintenance_type: '',
    failure_type: '',
    technician_assigned: '',
    scheduled_start: undefined,
    scheduled_time: '09:00',
    estimated_duration_hours: '1',
    estimated_cost: '5000000',
    notes: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);
  const [technicians, setTechnicians] = useState<TechnicianAvailability[]>(FALLBACK_TECHNICIANS);
  const [loadingTechnicians, setLoadingTechnicians] = useState(false);
  const [showProductIdSuggestions, setShowProductIdSuggestions] = useState(false);

  const [machines, setMachines] = useState<MachineSuggestion[]>([]);
  const [filteredMachines, setFilteredMachines] = useState<MachineSuggestion[]>([]);
  const [loadingMachines, setLoadingMachines] = useState(false);
  const [machinesError, setMachinesError] = useState<string | null>(null);
  const [fallbackSuggestions, setFallbackSuggestions] = useState<string[]>([]);

  const loadMachines = async () => {
    setLoadingMachines(true);
    setMachinesError(null);
    try {
      const machineList = await ticketAPI.getMachinesForSuggestions();
      if (machineList && machineList.length > 0) {
        setMachines(machineList);
      } else {
        // If API returns empty, keep machines empty (allow manual entry)
        setMachines([]);
      }
    } catch (error) {
      console.warn('Failed to load machines, allowing manual entry:', error);
      setMachinesError('Failed to load machines. You can enter product ID manually.');
      setMachines([]);
    } finally {
      setLoadingMachines(false);
    }
  };

  const loadTechniciansFromAPI = async () => {
    setLoadingTechnicians(true);
    try {
      const response = await ticketAPI.getAvailableTechnicians();
      if (response && response.all_technicians && response.all_technicians.length > 0) {
        const transformedTechnicians: TechnicianAvailability[] = response.all_technicians.map((name) => {
          // Find the skill for this technician from technicians_by_skill
          let skill = 'General';
          if (response.technicians_by_skill) {
            for (const [skillName, technicianNames] of Object.entries(response.technicians_by_skill)) {
              if (technicianNames.includes(name)) {
                skill = skillName;
                break;
              }
            }
          }
          return {
            name,
            available: true,
            skill,
            currentTask: undefined,
            nextFree: undefined,
            available_slots: []
          };
        });
        setTechnicians(transformedTechnicians);
      }
    } catch (error) {
      console.warn('Failed to load technicians from API, using fallback:', error);
    } finally {
      setLoadingTechnicians(false);
    }
  };

  // Reset form when modal opens/closes
  useEffect(() => {
    if (open) {
      setTechnicians(FALLBACK_TECHNICIANS);
      loadMachines();
      loadTechniciansFromAPI();
    } else {
      setFormData({
        product_id: '',
        maintenance_type: '',
        failure_type: '',
        technician_assigned: '',
        scheduled_start: undefined,
        scheduled_time: '09:00',
        estimated_duration_hours: '1',
        estimated_cost: '5000000',
        notes: ''
      });
      setErrors({});
      setShowProductIdSuggestions(false);
      setFilteredMachines([]);
      setFallbackSuggestions([]);
      // Reset technicians to fallback on close
      setTechnicians(FALLBACK_TECHNICIANS);
      // Reset machines state on close
      setMachines([]);
      setMachinesError(null);
      // Reset success state on close
      setCreatedTicketId(null);
    }
  }, [open]);

  // Load technicians when date/time changes
  useEffect(() => {
    if (formData.scheduled_start && formData.scheduled_time && formData.estimated_duration_hours) {
      loadTechnicians();
    }
  }, [formData.scheduled_start, formData.scheduled_time, formData.estimated_duration_hours]);

  const loadTechnicians = async () => {
    if (!formData.scheduled_start || !formData.scheduled_time || !formData.estimated_duration_hours) return;

    setLoadingTechnicians(true);
    try {
      const startDateTime = new Date(formData.scheduled_start);
      const timeParts = formData.scheduled_time.split(':');
      startDateTime.setHours(
        parseInt(timeParts[0] || '9', 10),
        parseInt(timeParts[1] || '0', 10)
      );

      const endDateTime = new Date(startDateTime.getTime() +
        parseFloat(formData.estimated_duration_hours) * 60 * 60 * 1000);

      const startDateStr = startDateTime.toISOString().split('T')[0] || '';
      const endDateStr = endDateTime.toISOString().split('T')[0] || '';

      const availableTechnicians = await ticketAPI.getTechnicianAvailability(
        startDateStr,
        endDateStr
      );

      if (availableTechnicians && availableTechnicians.length > 0) {
        setTechnicians(availableTechnicians);
      }
    } catch (error) {
      console.warn('Using fallback technicians:', error);
    } finally {
      setLoadingTechnicians(false);
    }
  };

  const filterMachines = (searchValue: string, machineList: MachineSuggestion[]): MachineSuggestion[] => {
    if (!searchValue.trim()) return [];
    const lowerSearch = searchValue.toLowerCase();
    return machineList.filter((machine) =>
      machine.product_id.toLowerCase().includes(lowerSearch)
    );
  };

  const handleProductIdChange = (value: string) => {
    setFormData((prev) => ({ ...prev, product_id: value }));

    if (value.length > 0) {
      if (machines.length > 0) {
        const filtered = filterMachines(value, machines);
        setFilteredMachines(filtered);
        setFallbackSuggestions([]);
        setShowProductIdSuggestions(filtered.length > 0);
      } else {
        const filtered = FALLBACK_PRODUCT_ID_SUGGESTIONS.filter((id) =>
          id.toLowerCase().includes(value.toLowerCase())
        );
        setFallbackSuggestions(filtered);
        setFilteredMachines([]);
        setShowProductIdSuggestions(filtered.length > 0);
      }
    } else {
      setShowProductIdSuggestions(false);
      setFilteredMachines([]);
      setFallbackSuggestions([]);
    }

    // Clear product_id error when user starts typing
    if (errors.product_id) {
      setErrors((prev) => ({ ...prev, product_id: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Product ID validation (required)
    if (!formData.product_id.trim()) {
      newErrors.product_id = 'Product ID is required';
    } else if (!isValidProductId(formData.product_id)) {
      newErrors.product_id = 'Invalid product ID format';
    }

    // Maintenance type validation (required)
    if (!formData.maintenance_type) {
      newErrors.maintenance_type = 'Maintenance type is required';
    }

    // Failure type validation (required)
    if (!formData.failure_type) {
      newErrors.failure_type = 'Failure type is required';
    }

    // Technician validation (required)
    if (!formData.technician_assigned) {
      newErrors.technician_assigned = 'Technician assignment is required';
    }

    // Scheduled start validation (required)
    if (!formData.scheduled_start) {
      newErrors.scheduled_start = 'Scheduled date is required';
    }

    // Time validation (required as part of scheduled_start)
    if (!formData.scheduled_time) {
      newErrors.scheduled_time = 'Scheduled time is required';
    }

    // Duration and cost are optional - validation only if provided and invalid
    // If provided, validate format; if empty, defaults will be applied in handleSubmit
    if (formData.estimated_duration_hours) {
      const duration = parseFloat(formData.estimated_duration_hours);
      if (!isValidDuration(duration)) {
        newErrors.estimated_duration_hours = 'Duration must be a positive number';
      }
    }

    if (formData.estimated_cost) {
      const cost = parseFloat(formData.estimated_cost);
      if (isNaN(cost) || cost < 0) {
        newErrors.estimated_cost = 'Cost must be a valid positive number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      // Combine date and time for scheduled_start
      const scheduledDateTime = new Date(formData.scheduled_start!);
      const timeParts = formData.scheduled_time.split(':');
      scheduledDateTime.setHours(
        parseInt(timeParts[0] || '9', 10),
        parseInt(timeParts[1] || '0', 10)
      );

      const DEFAULT_DURATION_HOURS = 8;
      const DEFAULT_ESTIMATED_COST = 5000000;

      // Parse duration with default fallback
      const durationValue = formData.estimated_duration_hours.trim();
      const estimatedDuration = durationValue ? parseFloat(durationValue) : DEFAULT_DURATION_HOURS;

      // Parse cost with default fallback
      const costValue = formData.estimated_cost.trim();
      const estimatedCost = costValue ? parseFloat(costValue) : DEFAULT_ESTIMATED_COST;

      // Construct CreateTicketRequest with required fields and defaults
      const requestData: CreateTicketRequest = {
        product_id: formData.product_id.trim(),
        maintenance_type: formData.maintenance_type as MaintenanceType,
        failure_type: formData.failure_type,
        technician_assigned: formData.technician_assigned,
        scheduled_start: scheduledDateTime.toISOString(),
        estimated_duration_hours: isNaN(estimatedDuration) || estimatedDuration <= 0
          ? DEFAULT_DURATION_HOURS
          : estimatedDuration,
        estimated_cost: isNaN(estimatedCost) || estimatedCost < 0
          ? DEFAULT_ESTIMATED_COST
          : estimatedCost,
        notes: formData.notes.trim() || undefined
      };

      // Call updated createTicket method (uses query parameters)
      const createdTicket = await ticketAPI.createTicket(requestData);

      const ticketId = createdTicket.ticket_id || (createdTicket as any).id || 'Created';

      // Set submitting to false first so the success message can be shown
      setIsSubmitting(false);
      setCreatedTicketId(ticketId);

      // Notify parent component
      onCreate?.(createdTicket);

      // Auto-close after showing success message (3 seconds for better visibility)
      setTimeout(() => {
        onOpenChange(false);
      }, 3000);
    } catch (error: any) {
      console.error('Failed to create ticket:', error);
      setErrors({
        general: error.message || 'Failed to create ticket. Please try again.'
      });
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(
        'max-w-2xl max-h-[90vh] overflow-y-auto',
        isMobile && 'w-[95vw] max-w-[95vw] h-[95vh] max-h-[95vh] p-4'
      )}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base md:text-lg">
            <Wrench className="h-4 w-4 md:h-5 md:w-5" />
            Create Maintenance Ticket
          </DialogTitle>
          <DialogDescription className="text-sm">
            Schedule a new maintenance task for a machine or equipment.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <RequiredFieldsLegend className="mt-2" />
          {/* Success message with ticket ID */}
          {createdTicketId && (
            <div className="p-4 text-sm bg-green-500/10 border border-green-500/30 rounded-md">
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">Ticket Created Successfully!</span>
              </div>
              <p className="mt-2 text-green-300">
                Ticket ID: <span className="font-mono font-semibold">{createdTicketId}</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Closing automatically...
              </p>
            </div>
          )}

          {errors.general && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-md">
              {errors.general}
            </div>
          )}

          {/* Product ID with Autocomplete */}
          <div className="space-y-2">
            <Label htmlFor="product_id" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Product ID *
            </Label>
            <div className="relative">
              <Input
                id="product_id"
                value={formData.product_id}
                onChange={(e) => handleProductIdChange(e.target.value)}
                placeholder="Enter product ID (e.g., PUMP-001)"
                className={errors.product_id ? 'border-red-500' : ''}
                disabled={!!createdTicketId}
              />
              {/* Loading indicator for machines */}
              {loadingMachines && (
                <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-md shadow-lg p-3 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                  Loading machines...
                </div>
              )}
              {showProductIdSuggestions && filteredMachines.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-md shadow-lg max-h-40 overflow-y-auto">
                  {filteredMachines.map((machine) => (
                    <button
                      key={machine.product_id}
                      type="button"
                      className="w-full px-3 py-2 text-left text-popover-foreground hover:bg-accent focus:bg-accent flex items-center justify-between"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, product_id: machine.product_id }));
                        setShowProductIdSuggestions(false);
                        setFilteredMachines([]);
                      }}
                    >
                      <span>{machine.product_id}</span>
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded',
                        machine.type === 'H' && 'bg-red-500/20 text-red-400',
                        machine.type === 'M' && 'bg-yellow-500/20 text-yellow-400',
                        machine.type === 'L' && 'bg-green-500/20 text-green-400'
                      )}>
                        {machine.type === 'H' ? 'High' : machine.type === 'M' ? 'Medium' : machine.type === 'L' ? 'Low' : machine.type}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {showProductIdSuggestions && fallbackSuggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-md shadow-lg max-h-40 overflow-y-auto">
                  {fallbackSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      className="w-full px-3 py-2 text-left text-popover-foreground hover:bg-accent focus:bg-accent"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, product_id: suggestion }));
                        setShowProductIdSuggestions(false);
                        setFallbackSuggestions([]);
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {errors.product_id && (
              <p className="text-sm text-red-400">{errors.product_id}</p>
            )}
            {machinesError && !errors.product_id && (
              <p className="text-xs text-muted-foreground">{machinesError}</p>
            )}
          </div>

          {/* Maintenance Type */}
          <div className="space-y-2">
            <Label htmlFor="maintenance_type">Maintenance Type *</Label>
            <Select
              value={formData.maintenance_type}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, maintenance_type: value as MaintenanceType }))}
            >
              <SelectTrigger className={errors.maintenance_type ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {MAINTENANCE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.maintenance_type && (
              <p className="text-sm text-red-400">{errors.maintenance_type}</p>
            )}
          </div>

          {/* Failure Type */}
          <div className="space-y-2">
            <Label htmlFor="failure_type">Failure Type *</Label>
            <Select
              value={formData.failure_type}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, failure_type: value }))}
            >
              <SelectTrigger className={errors.failure_type ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select failure type" />
              </SelectTrigger>
              <SelectContent>
                {FAILURE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.failure_type && (
              <p className="text-sm text-red-400">{errors.failure_type}</p>
            )}
          </div>

          {/* Scheduled Date and Time */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Scheduled Date *
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !formData.scheduled_start && 'text-muted-foreground',
                      errors.scheduled_start && 'border-red-500'
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {formData.scheduled_start ? (
                      format(formData.scheduled_start, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={formData.scheduled_start}
                    onSelect={(date) => {
                      // When date changes, check if current time is still valid
                      const availableTimes = getAvailableTimeOptions(date);
                      const currentTime = formData.scheduled_time;

                      // If current time is not in available times, reset to first available or empty
                      const newTime = availableTimes.includes(currentTime)
                        ? currentTime
                        : (availableTimes[0] || '');

                      setFormData((prev) => ({
                        ...prev,
                        scheduled_start: date,
                        scheduled_time: newTime
                      }));
                    }}
                    disabled={(date) => startOfDay(date) < startOfDay(new Date())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.scheduled_start && (
                <p className="text-sm text-red-400">{errors.scheduled_start}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduled_time" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Scheduled Time *
              </Label>
              <Select
                value={formData.scheduled_time}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, scheduled_time: value }))}
              >
                <SelectTrigger className={errors.scheduled_time ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableTimeOptions(formData.scheduled_start).map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.scheduled_time && (
                <p className="text-sm text-red-400">{errors.scheduled_time}</p>
              )}
            </div>
          </div>

          {/* Duration and Cost */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="estimated_duration_hours" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Duration (hours) *
              </Label>
              <Input
                id="estimated_duration_hours"
                type="number"
                step="0.5"
                min="0.5"
                max="24"
                value={formData.estimated_duration_hours}
                onChange={(e) => setFormData((prev) => ({ ...prev, estimated_duration_hours: e.target.value }))}
                placeholder="e.g., 1.5"
                className={errors.estimated_duration_hours ? 'border-red-500' : ''}
              />
              {errors.estimated_duration_hours && (
                <p className="text-sm text-red-400">{errors.estimated_duration_hours}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimated_cost" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Estimated Cost *
              </Label>
              <Input
                id="estimated_cost"
                type="number"
                min="0"
                value={formData.estimated_cost}
                onChange={(e) => setFormData((prev) => ({ ...prev, estimated_cost: e.target.value }))}
                placeholder="e.g., 1500000"
                className={errors.estimated_cost ? 'border-red-500' : ''}
              />
              {errors.estimated_cost && (
                <p className="text-sm text-red-400">{errors.estimated_cost}</p>
              )}
            </div>
          </div>

          {/* Technician Assignment */}
          <div className="space-y-2">
            <Label htmlFor="technician_assigned" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Assigned Technician *
            </Label>
            <Select
              value={formData.technician_assigned}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, technician_assigned: value }))}
              disabled={loadingTechnicians}
            >
              <SelectTrigger className={errors.technician_assigned ? 'border-red-500' : ''}>
                <SelectValue placeholder={loadingTechnicians ? 'Loading technicians...' : 'Select technician'} />
              </SelectTrigger>
              <SelectContent>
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
            {errors.technician_assigned && (
              <p className="text-sm text-red-400">{errors.technician_assigned}</p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Any additional information or special instructions..."
              className="w-full min-h-[80px] px-3 py-2 border border-input bg-background text-foreground rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Submit Buttons */}
          <div className={cn(
            'flex gap-3 pt-4',
            isMobile ? 'flex-col-reverse' : 'justify-end'
          )}>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className={isMobile ? 'w-full' : ''}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !!createdTicketId}
              className={cn(
                'flex items-center gap-2',
                isMobile && 'w-full'
              )}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : createdTicketId ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Created
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Create Ticket
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}