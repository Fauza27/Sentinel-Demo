import { useState, useEffect } from 'react';
import { Settings, CheckCircle, XCircle, Calendar, Clock, User, AlertTriangle, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { NetworkError, ValidationError, APIError } from '../../services/api/tickets';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import type { MaintenanceType } from '../../types/tickets';
import { ticketAPI } from '../../services/api/tickets';
import { getMachineIdsFromRecommendations, getTechnicianNames, type MachineDetails } from '../../services/api/prioritization';
import { cn } from '../../lib/utils';
import { transformScheduleForConfirm } from '../../utils/tickets/scheduleTransform';
import { formatCurrencyAbbreviated } from '../../utils/formatting';

interface OptimizeScheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOptimizeComplete?: (result: { success: boolean; message?: string; ticketCount?: number }) => void;
}

interface OptimizedScheduleItem {
  ticket_id?: string;
  product_id: string;
  type: string;
  maintenance_type: MaintenanceType;
  failure_type: string;
  technician_assigned: string;
  scheduled_start: string;
  estimated_duration_hours: number;
  estimated_cost: number;
  priority_score?: number;
  optimization_reason?: string;
  urgency_category?: string;  // "IMMEDIATE (within 4 hours)", "TODAY (within 24 hours)", etc.
  risk_level?: string;        // "Critical", "High", "Medium"
  primary_risks?: string[];   // ["Power", "Random"], etc.
}

interface OptimizationResult {
  success: boolean;
  optimized_schedule: OptimizedScheduleItem[];
  total_cost_savings?: number;
  total_time_savings?: number;
  conflicts_resolved?: number;
  optimization_summary?: string;
  warnings?: string[];
}

const MAINTENANCE_TYPE_COLORS = {
  'Preventive': 'bg-blue-500/20 text-blue-300',
  'Corrective': 'bg-orange-500/20 text-orange-300',
  'Emergency': 'bg-red-500/20 text-red-300'
} as const;

/** Returns color classes for urgency category badges */
export function getUrgencyBadgeColor(urgencyCategory: string | undefined): string {
  if (!urgencyCategory) return 'bg-gray-500/20 text-gray-300';

  const category = urgencyCategory.toUpperCase();
  if (category.includes('IMMEDIATE')) {
    return 'bg-red-500/20 text-red-300 border-red-500/30';
  }
  if (category.includes('TODAY')) {
    return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
  }
  if (category.includes('THIS_WEEK') || category.includes('WEEK')) {
    return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
  }
  return 'bg-gray-500/20 text-gray-300';
}

/** Returns color classes for risk level badges */
export function getRiskLevelBadgeColor(riskLevel: string | undefined): string {
  if (!riskLevel) return 'bg-gray-500/20 text-gray-300';

  const level = riskLevel.toLowerCase();
  if (level === 'critical') {
    return 'bg-red-500/20 text-red-300 border-red-500/30';
  }
  if (level === 'high') {
    return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
  }
  if (level === 'medium') {
    return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
  }
  if (level === 'low') {
    return 'bg-green-500/20 text-green-300 border-green-500/30';
  }
  return 'bg-gray-500/20 text-gray-300';
}

/** Formats optimization errors into user-friendly messages */
export function formatOptimizationError(error: unknown): string {
  // Handle NetworkError - connection issues
  if (error instanceof NetworkError) {
    return 'Cannot connect to the server. Please check your network connection and ensure the backend is running.';
  }

  // Handle ValidationError - missing data or invalid input
  if (error instanceof ValidationError) {
    const message = error.message?.toLowerCase() || '';
    if (message.includes('field required') || message.includes('validation')) {
      return 'No machines currently require optimization. Schedule maintenance tickets first.';
    }
    if (message.includes('machine') && (message.includes('invalid') || message.includes('not found'))) {
      return 'One or more machine IDs are invalid. Please refresh and try again.';
    }
    if (message.includes('technician') && (message.includes('invalid') || message.includes('not found'))) {
      return 'One or more technician names are invalid. Please refresh and try again.';
    }
    return 'Invalid request data. Please check your input and try again.';
  }

  // Handle APIError - server errors
  if (error instanceof APIError) {
    if (error.status && error.status >= 500) {
      return 'Server is temporarily unavailable. Please try again later.';
    }
    // Sanitize the message to avoid raw objects
    const sanitizedMessage = sanitizeErrorMessage(error.message);
    return `Optimization failed: ${sanitizedMessage}`;
  }

  // Handle standard Error objects
  if (error instanceof Error) {
    const message = error.message?.toLowerCase() || '';

    // Network-related errors (fetch failures)
    if (message.includes('fetch') || message.includes('network') || message.includes('failed to fetch')) {
      return 'Cannot connect to the server. Please check your network connection and ensure the backend is running.';
    }

    // No machines case
    if (message.includes('no machines')) {
      return 'No machines currently require maintenance optimization. Schedule maintenance tickets first.';
    }

    // No technicians case
    if (message.includes('no technicians')) {
      return 'No technicians are currently available. Please try again later.';
    }

    // Validation-related errors
    if (message.includes('field required') || message.includes('validation error')) {
      return 'No machines currently require optimization. Schedule maintenance tickets first.';
    }

    // Invalid machine IDs
    if (message.includes('machine') && (message.includes('invalid') || message.includes('not found'))) {
      return 'One or more machine IDs are invalid. Please refresh and try again.';
    }

    // Invalid technicians
    if (message.includes('technician') && (message.includes('invalid') || message.includes('not found'))) {
      return 'One or more technician names are invalid. Please refresh and try again.';
    }

    // Sanitize and return the message
    const sanitizedMessage = sanitizeErrorMessage(error.message);
    if (sanitizedMessage) {
      return `Optimization failed: ${sanitizedMessage}`;
    }
  }

  // Fallback for unknown error types
  return 'Optimization failed. Please try again or contact support.';
}

/** Sanitizes error messages to be human-readable */
export function sanitizeErrorMessage(message: string | undefined): string {
  if (!message) {
    return 'Unknown error';
  }

  // Check for [object Object] pattern
  if (message.includes('[object Object]')) {
    return 'An unexpected error occurred';
  }

  // Check for stack traces (lines starting with "at ")
  if (message.includes('\n    at ') || message.includes('\nat ')) {
    // Extract just the first line (the actual error message)
    const firstLine = message.split('\n')[0];
    return firstLine || 'An unexpected error occurred';
  }

  // Check for JSON-like strings that might be raw objects
  if (message.startsWith('{') && message.endsWith('}')) {
    try {
      JSON.parse(message);
      return 'An unexpected error occurred';
    } catch {
      // Not valid JSON, keep the message
    }
  }

  // Truncate very long messages
  if (message.length > 200) {
    return `${message.substring(0, 197)  }...`;
  }

  return message;
}

/** Formats confirmation errors into user-friendly messages */
function formatConfirmationError(error: unknown): string {
  if (error instanceof NetworkError) {
    return 'Cannot connect to the server. Please check your network connection and try again.';
  }

  if (error instanceof APIError && error.status && error.status >= 500) {
    return 'Server is temporarily unavailable. Please try again later.';
  }

  if (error instanceof Error) {
    const message = error.message?.toLowerCase() || '';
    if (message.includes('fetch') || message.includes('network')) {
      return 'Cannot connect to the server. Please check your network connection and try again.';
    }
    const sanitizedMessage = sanitizeErrorMessage(error.message);
    return `Failed to confirm schedule: ${sanitizedMessage}`;
  }

  return 'Failed to confirm schedule. Please try again.';
}

export default function OptimizeScheduleModal({
  open,
  onOpenChange,
  onOptimizeComplete
}: OptimizeScheduleModalProps) {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'initial' | 'reviewing' | 'confirmed'>('initial');

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!open) {
      setOptimizationResult(null);
      setError(null);
      setStep('initial');
      setIsOptimizing(false);
      setIsConfirming(false);
    }
  }, [open]);

  const formatCurrency = (amount: number) => {
    // Handle NaN, undefined, or null values
    if (amount === undefined || amount === null || isNaN(amount)) {
      return { display: 'Rp 0', full: 'Rp 0' };
    }
    return formatCurrencyAbbreviated(amount);
  };

  const formatDateTime = (dateString: string) => {
    // Handle empty, undefined, or invalid date strings
    if (!dateString) {
      return 'Not scheduled';
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString; // Return original string if it can't be parsed
    }
    return date.toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    setError(null);

    try {
      // Fetch machine IDs from recommendations API (prioritized by urgency)
      let machineIds: string[];
      let machineDetails: Map<string, MachineDetails>;
      try {
        const result = await getMachineIdsFromRecommendations();
        machineIds = result.machineIds;
        machineDetails = result.machineDetails;
      } catch (machineError) {
        // Handle empty recommendations case with appropriate message
        if (machineError instanceof Error && machineError.message.includes('No machines')) {
          setError('No machines currently require maintenance optimization. Schedule maintenance tickets first.');
          setIsOptimizing(false);
          return;
        }
        throw machineError;
      }

      // Fetch valid technician names from backend
      let availableTechnicians: string[];
      try {
        availableTechnicians = await getTechnicianNames();
      } catch (techError) {
        // Handle no technicians case
        if (techError instanceof Error && techError.message.includes('No technicians')) {
          setError('No technicians are currently available. Please try again later.');
          setIsOptimizing(false);
          return;
        }
        throw techError;
      }

      // Format start_date as ISO 8601 datetime string (e.g., "2025-12-13T08:00:00")
      const startDate = new Date();
      startDate.setHours(8, 0, 0, 0); // Set to 8:00 AM
      const formattedStartDate = startDate.toISOString().split('.')[0]; // Remove milliseconds

      const result = await ticketAPI.optimizeSchedule({
        machine_ids: machineIds,
        constraints: {
          start_date: formattedStartDate,
          available_technicians: availableTechnicians,
          respect_existing_schedule: true,
          max_downtime_hours: 8
        }
      });

      // Handle the response format from backend
      if (result.status === 'success' && result.data) {
        // Transform the backend response to match our interface
        const rawSchedule = result.data.optimized_schedule || [];

        // Flatten the nested structure: API returns [{day, tasks: [...]}] but we need a flat array
        // Handle both nested (day/tasks) and flat array formats
        const flattenedTasks: any[] = [];
        for (const item of rawSchedule) {
          if (item.tasks && Array.isArray(item.tasks)) {
            // Nested format: {day: "2025-12-13", tasks: [{...}, {...}]}
            for (const task of item.tasks) {
              flattenedTasks.push({
                ...task,
                day: item.day, // Preserve the day for scheduling
              });
            }
          } else {
            // Flat format: item is already a task object
            flattenedTasks.push(item);
          }
        }

        const transformedSchedule: OptimizedScheduleItem[] = flattenedTasks.map((item: any) => {
          const productId = item.product_id || item.machine_id || item.productId || 'Unknown';
          // Get machine details from recommendations API (stored in machineDetails)
          const details = machineDetails.get(productId);

          // Build scheduled_start from day + time_slot if available
          let scheduledStart = item.scheduled_start || item.start_time;
          if (!scheduledStart && item.day && item.time_slot) {
            // Parse time_slot like "00:00-08:00" to get start time
            const startTime = item.time_slot.split('-')[0];
            scheduledStart = `${item.day}T${startTime}:00`;
          }
          if (!scheduledStart) {
            scheduledStart = formattedStartDate;
          }

          return {
            ticket_id: item.ticket_id,
            // Map product_id from various possible field names
            product_id: productId,
            // Map type field
            type: item.type || item.machine_type || item.maintenance_type || 'Maintenance',
            // Map maintenance_type with fallback
            maintenance_type: (item.maintenance_type || item.maintenanceType || 'Preventive') as MaintenanceType,
            // Map failure_type - prefer recommendations API data, then backend response
            failure_type: details?.failureType || item.failure_type || item.failureType || item.predicted_failure_type || 'General',
            // Map technician_assigned from various possible field names
            technician_assigned: item.technician_assigned || item.technician || item.assigned_technician || 'Unassigned',
            // Map scheduled_start - handle various date formats including day + time_slot
            scheduled_start: scheduledStart,
            // Map estimated_duration_hours with fallback - also check estimated_downtime
            estimated_duration_hours: item.estimated_duration_hours ?? item.duration_hours ?? item.estimated_downtime ?? item.downtime ?? 4,
            // Map estimated_cost with fallback to 0
            estimated_cost: item.estimated_cost ?? item.cost ?? item.maintenance_cost ?? 0,
            // Map priority_score
            priority_score: item.priority_score ?? item.priority,
            // Map optimization_reason
            optimization_reason: item.optimization_reason || item.reason,
            // Enrich with machine details from recommendations API
            urgency_category: details?.urgencyCategory,
            risk_level: details?.riskLevel,
            primary_risks: details?.primaryRisks,
          };
        });

        setOptimizationResult({
          success: true,
          optimized_schedule: transformedSchedule,
          total_cost_savings: result.data.summary?.total_cost_savings ?? result.data.summary?.cost_savings,
          total_time_savings: result.data.summary?.total_time_savings ?? result.data.summary?.time_savings,
          conflicts_resolved: result.data.summary?.conflicts_resolved,
          optimization_summary: result.data.summary?.description || result.data.summary?.message || `Optimized ${transformedSchedule.length} maintenance tasks`,
          warnings: result.data.warnings
        });
      } else {
        setOptimizationResult(result);
      }
      setStep('reviewing');
    } catch (error: unknown) {
      console.error('Failed to optimize schedule:', error);
      setError(formatOptimizationError(error));
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleApprove = async () => {
    if (!optimizationResult) return;

    setIsConfirming(true);
    setError(null);

    try {
      // Transform flat schedule to nested day/tasks structure for backend
      const confirmRequest = transformScheduleForConfirm(optimizationResult.optimized_schedule);
      const result = await ticketAPI.confirmSchedule(confirmRequest);

      // Extract ticket count from response or use schedule length
      const ticketCount = result?.data?.tickets_created ??
                          result?.tickets_created ??
                          optimizationResult.optimized_schedule.length;

      setStep('confirmed');

      // Close modal after a short delay, then notify parent to refresh and show toast
      setTimeout(() => {
        onOpenChange(false);
        // Notify parent with ticket count for toast notification
        onOptimizeComplete?.({
          success: true,
          message: `Successfully created ${ticketCount} maintenance ticket${ticketCount !== 1 ? 's' : ''}!`,
          ticketCount
        });
      }, 1500);
    } catch (error: unknown) {
      console.error('Failed to confirm schedule:', error);
      toast.error('Failed to create tickets. Please try again.');
      setError(formatConfirmationError(error));
    } finally {
      setIsConfirming(false);
    }
  };

  const handleReject = () => {
    setOptimizationResult(null);
    setStep('initial');
    setError(null);
  };

  const renderInitialStep = () => (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
          <Zap className="h-8 w-8 text-blue-400" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">Optimize Maintenance Schedule</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Our AI will analyze your current maintenance schedule and suggest optimizations to reduce costs,
            minimize conflicts, and improve efficiency.
          </p>
        </div>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/30 rounded-md p-4">
        <div className="flex items-start gap-3">
          <Settings className="h-5 w-5 text-blue-400 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-blue-300 mb-1">
              Optimization Features
            </p>
            <ul className="text-blue-300/80 space-y-1">
              <li>• Resolve technician scheduling conflicts</li>
              <li>• Optimize for cost efficiency and resource utilization</li>
              <li>• Minimize equipment downtime</li>
              <li>• Balance workload across technicians</li>
            </ul>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-md flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          {error}
        </div>
      )}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isOptimizing}
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={handleOptimize}
          disabled={isOptimizing}
          className="flex items-center gap-2"
        >
          {isOptimizing ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Optimizing...
            </>
          ) : (
            <>
              <Zap className="h-4 w-4" />
              Start Optimization
            </>
          )}
        </Button>
      </div>
    </div>
  );

  const renderReviewStep = () => {
    if (!optimizationResult) return null;

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground">Review Optimized Schedule</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Please review the suggested optimizations below and approve or reject the changes.
          </p>
        </div>

        {/* Optimization Summary */}
        {optimizationResult.optimization_summary && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-400" />
                Optimization Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{optimizationResult.optimization_summary}</p>

              <div className="grid grid-cols-3 gap-4 pt-2">
                {optimizationResult.total_cost_savings !== undefined && (
                  <div className="text-center">
                    {(() => {
                      const formatted = formatCurrency(optimizationResult.total_cost_savings);
                      const showTooltip = formatted.display !== formatted.full;
                      return showTooltip ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="text-lg font-semibold text-green-400 cursor-help">
                              {formatted.display}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{formatted.full}</p>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <div className="text-lg font-semibold text-green-400">
                          {formatted.display}
                        </div>
                      );
                    })()}
                    <div className="text-xs text-muted-foreground">Cost Savings</div>
                  </div>
                )}
                {optimizationResult.total_time_savings !== undefined && (
                  <div className="text-center">
                    <div className="text-lg font-semibold text-blue-400">
                      {optimizationResult.total_time_savings}h
                    </div>
                    <div className="text-xs text-muted-foreground">Time Savings</div>
                  </div>
                )}
                {optimizationResult.conflicts_resolved !== undefined && (
                  <div className="text-center">
                    <div className="text-lg font-semibold text-orange-400">
                      {optimizationResult.conflicts_resolved}
                    </div>
                    <div className="text-xs text-muted-foreground">Conflicts Resolved</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Warnings */}
        {optimizationResult.warnings && optimizationResult.warnings.length > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-md p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-yellow-300 mb-2">Warnings</p>
                <ul className="text-yellow-300/80 space-y-1">
                  {optimizationResult.warnings.map((warning, index) => (
                    <li key={index}>• {warning}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Optimized Schedule Items */}
        <div className="space-y-3">
          <h4 className="font-medium text-foreground">Suggested Schedule ({optimizationResult.optimized_schedule.length} items)</h4>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {optimizationResult.optimized_schedule.map((item, index) => (
              <Card key={index} className="border-l-4 border-l-blue-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground">{item.product_id}</span>
                        <Badge className={cn('text-xs', MAINTENANCE_TYPE_COLORS[item.maintenance_type])}>
                          {item.maintenance_type}
                        </Badge>
                        {item.priority_score && (
                          <Badge variant="outline" className="text-xs">
                            Priority: {item.priority_score}
                          </Badge>
                        )}
                      </div>

                      {/* Urgency and Risk Badges */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {item.urgency_category && (
                          <Badge
                            data-testid="urgency-badge"
                            className={cn('text-xs', getUrgencyBadgeColor(item.urgency_category))}
                          >
                            {item.urgency_category}
                          </Badge>
                        )}
                        {item.risk_level && (
                          <Badge
                            data-testid="risk-level-badge"
                            className={cn('text-xs', getRiskLevelBadgeColor(item.risk_level))}
                          >
                            Risk: {item.risk_level}
                          </Badge>
                        )}
                      </div>

                      {/* Primary Risk Factors */}
                      {item.primary_risks && item.primary_risks.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap" data-testid="primary-risks">
                          <span className="text-xs text-muted-foreground font-medium">Risks:</span>
                          {item.primary_risks.map((risk, riskIndex) => (
                            <Badge
                              key={riskIndex}
                              variant="outline"
                              className="text-xs bg-slate-500/10"
                              data-testid="risk-factor-badge"
                            >
                              {risk}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="text-sm text-muted-foreground space-y-1">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDateTime(item.scheduled_start)}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {item.estimated_duration_hours ?? 0}h
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {item.technician_assigned || 'Unassigned'}
                          </div>
                        </div>

                        {item.type && (
                          <div>
                            <span className="font-medium">Type:</span> {item.type}
                          </div>
                        )}

                        <div>
                          <span className="font-medium">Cost:</span>{' '}
                          {(() => {
                            const formatted = formatCurrency(item.estimated_cost);
                            const showTooltip = formatted.display !== formatted.full;
                            return showTooltip ? (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="cursor-help">{formatted.display}</span>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{formatted.full}</p>
                                </TooltipContent>
                              </Tooltip>
                            ) : (
                              <span>{formatted.display}</span>
                            );
                          })()}
                        </div>

                        {item.optimization_reason && (
                          <div className="text-blue-400 text-xs">
                            <span className="font-medium">Optimization:</span> {item.optimization_reason}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-md flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleReject}
            disabled={isConfirming}
            className="flex items-center gap-2"
          >
            <XCircle className="h-4 w-4" />
            Reject
          </Button>
          <Button
            type="button"
            onClick={handleApprove}
            disabled={isConfirming}
            className="flex items-center gap-2"
          >
            {isConfirming ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Confirming...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4" />
                Approve & Apply
              </>
            )}
          </Button>
        </div>
      </div>
    );
  };

  const renderConfirmedStep = () => (
    <div className="text-center space-y-4">
      <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
        <CheckCircle className="h-8 w-8 text-green-400" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-green-300">Schedule Optimized Successfully!</h3>
        <p className="text-sm text-green-300/80 mt-2">
          Your maintenance schedule has been optimized and the changes have been applied.
        </p>
      </div>
    </div>
  );

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Optimize Maintenance Schedule
            </DialogTitle>
            <DialogDescription>
              Use AI-powered optimization to improve your maintenance scheduling efficiency.
            </DialogDescription>
          </DialogHeader>

          {step === 'initial' && renderInitialStep()}
          {step === 'reviewing' && renderReviewStep()}
          {step === 'confirmed' && renderConfirmedStep()}
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}