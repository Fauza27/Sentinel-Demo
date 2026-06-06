import React, { useState, useEffect } from 'react';
import { Calendar, CalendarDays, Clock, User, AlertCircle, CheckCircle, XCircle, Info } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Calendar as CalendarComponent } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '../../lib/utils';
import { format, startOfDay } from 'date-fns';
import type { TechnicianAvailability } from '../../types/tickets';
import { ticketAPI } from '../../services/api/tickets';
import { getAvailableTechnicians } from '../../services/api/prioritization';
import { FALLBACK_TECHNICIANS } from '../../constants/fallbackData';

interface TechnicianAvailabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Fallback skills if API fails to load
const DEFAULT_SKILL_OPTIONS = ['All Skills'];

export default function TechnicianAvailabilityModal({
  isOpen,
  onClose,
}: TechnicianAvailabilityModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSkill, setSelectedSkill] = useState<string>('All Skills');
  const [technicians, setTechnicians] = useState<TechnicianAvailability[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [skillOptions, setSkillOptions] = useState<string[]>(DEFAULT_SKILL_OPTIONS);
  const [skillsLoading, setSkillsLoading] = useState(false);

  // Fetch technician availability - uses same date for start and end (single date query)
  const fetchAvailability = async () => {
    if (!selectedDate) return;

    setLoading(true);
    setError(null);
    setUsingFallback(false);

    try {
      // Only pass skill filter when a specific skill is selected (not "All Skills")
      const skillFilter = selectedSkill !== 'All Skills' ? selectedSkill : undefined;
      const dateStr = selectedDate.toISOString().split('T')[0];
      // Use same date for both start_date and end_date (single date query)
      const data = await ticketAPI.getTechnicianAvailability(
        dateStr,
        dateStr,
        skillFilter
      );

      if (data && data.length > 0) {
        setTechnicians(data);
      } else {
        // Empty response - use fallback data
        setTechnicians(FALLBACK_TECHNICIANS);
        setUsingFallback(true);
      }
    } catch (err: any) {
      // Check if this is a validation error related to skill_required
      const skillFilter = selectedSkill !== 'All Skills' ? selectedSkill : undefined;
      const isSkillValidationError =
        err?.message?.toLowerCase().includes('skill') ||
        err?.message?.toLowerCase().includes('validation') ||
        err?.field === 'skill_required' ||
        (err?.status === 422 && skillFilter);

      // If it's a skill validation error and we have a skill filter, retry without it
      if (isSkillValidationError && selectedSkill !== 'All Skills') {
        try {
          const dateStr = selectedDate.toISOString().split('T')[0];
          // Retry without skill_required parameter
          const retryData = await ticketAPI.getTechnicianAvailability(
            dateStr,
            dateStr,
            undefined // No skill filter on retry
          );

          if (retryData && retryData.length > 0) {
            setTechnicians(retryData);
            setError('Skill filter not supported. Showing all technicians.');
          } else {
            // Retry also returned empty - use fallback
            setTechnicians(FALLBACK_TECHNICIANS);
            setUsingFallback(true);
            setError('Skill filter not supported. Showing demo technicians.');
          }
        } catch {
          // Retry also failed - use fallback data
          setTechnicians(FALLBACK_TECHNICIANS);
          setUsingFallback(true);
          setError('Live data unavailable. Showing demo technicians.');
        }
      } else {
        // Non-skill validation error - use fallback data with notice
        setTechnicians(FALLBACK_TECHNICIANS);
        setUsingFallback(true);
        setError('Live data unavailable. Showing demo technicians.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch available skills from backend when modal opens
  useEffect(() => {
    const fetchSkills = async () => {
      if (!isOpen) return;

      setSkillsLoading(true);
      try {
        const response = await getAvailableTechnicians();
        if (response?.data?.technicians_by_skill) {
          // Extract skill names from the technicians_by_skill keys
          const skills = Object.keys(response.data.technicians_by_skill);
          if (skills.length > 0) {
            setSkillOptions(['All Skills', ...skills]);
          }
        }
      } catch (err) {
        // Keep default options if API fails - don't show error for this
        console.warn('Failed to fetch skill options from backend:', err);
      } finally {
        setSkillsLoading(false);
      }
    };

    fetchSkills();
  }, [isOpen]);

  // Auto-fetch when date or skill change
  useEffect(() => {
    if (isOpen && selectedDate) {
      fetchAvailability();
    }
  }, [isOpen, selectedDate, selectedSkill]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setTechnicians([]);
      setUsingFallback(false);
      setSelectedSkill('All Skills');
    }
  }, [isOpen]);

  const handleClose = () => {
    onClose();
  };

  const getAvailabilityIcon = (available: boolean) => {
    return available ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  // Format a single time slot
  const formatTimeSlot = (slot: { start: string; end: string }): string => {
    const startTime = format(new Date(slot.start), 'h:mm a');
    const endTime = format(new Date(slot.end), 'h:mm a');
    return `${startTime} - ${endTime}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Technician Availability
          </DialogTitle>
          <DialogDescription>
            Check technician availability for a specific date.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Single Date and Skill Filter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Single Date Picker */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Date</label>
              <Popover open={isDateOpen} onOpenChange={setIsDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !selectedDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, 'PPP') : 'Select date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      if (date) {
                        setSelectedDate(date);
                        setIsDateOpen(false);
                      }
                    }}
                    disabled={(date) => date < startOfDay(new Date())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Skill Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Required Skill</label>
              <Select value={selectedSkill} onValueChange={setSelectedSkill} disabled={skillsLoading}>
                <SelectTrigger>
                  <SelectValue placeholder={skillsLoading ? 'Loading skills...' : 'Select skill'} />
                </SelectTrigger>
                <SelectContent>
                  {skillOptions.map((skill) => (
                    <SelectItem key={skill} value={skill}>
                      {skill}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Refresh Button */}
          <div className="flex justify-end">
            <Button onClick={fetchAvailability} disabled={loading || !selectedDate} size="sm">
              {loading ? 'Checking...' : 'Refresh'}
            </Button>
          </div>

          {/* Error Display */}
          {error && !usingFallback && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-md">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <span className="text-sm text-red-300">{error}</span>
            </div>
          )}

          {/* Fallback Data Info Banner */}
          {usingFallback && (
            <div className="flex items-center gap-2 p-3 bg-blue-500/10 border border-blue-500/30 rounded-md">
              <Info className="h-4 w-4 text-blue-400" />
              <span className="text-sm text-blue-300">
                {error || 'Showing demo technicians. Live availability data is not currently available.'}
              </span>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-6">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400"></div>
              <span className="ml-2 text-sm text-muted-foreground">Loading...</span>
            </div>
          )}

          {/* Technician List - Simplified compact layout */}
          {!loading && technicians.length > 0 && (
            <div className="space-y-2">
              {technicians.map((technician) => (
                <Card key={technician.name} className="p-3">
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between gap-2">
                      {/* Left: Name with icon and skill badge */}
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {getAvailabilityIcon(technician.available)}
                        <span className="font-medium truncate">{technician.name}</span>
                        {technician.skill && (
                          <Badge variant="outline" className="text-xs shrink-0">
                            {technician.skill}
                          </Badge>
                        )}
                      </div>

                      {/* Right: Availability status badge */}
                      <Badge
                        variant={technician.available ? 'default' : 'destructive'}
                        className="shrink-0"
                      >
                        {technician.available ? 'Available' : 'Busy'}
                      </Badge>
                    </div>

                    {/* Time slots - show all available slots */}
                    <div className="mt-2 text-xs text-muted-foreground pl-6">
                      {technician.available && technician.available_slots && technician.available_slots.length > 0 ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>Available slots:</span>
                          </div>
                          <div className="flex flex-wrap gap-1 pl-4">
                            {technician.available_slots.map((slot, index) => (
                              <Badge key={index} variant="secondary" className="text-xs font-normal">
                                {formatTimeSlot(slot)}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ) : technician.nextFree ? (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Next: {format(new Date(technician.nextFree), 'MMM d, h:mm a')}
                        </span>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* No Technicians Available */}
          {!loading && technicians.length === 0 && !error && !usingFallback && selectedDate && (
            <div className="text-center py-6">
              <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-base font-semibold mb-1">No Technicians Available</h3>
              <p className="text-sm text-muted-foreground">
                No technicians found for the selected date and skill.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
