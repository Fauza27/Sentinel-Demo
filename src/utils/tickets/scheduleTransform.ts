// Schedule transformation for Confirm Schedule API

export interface OptimizedScheduleItem {
  ticket_id?: string;
  product_id: string;
  type?: string;
  maintenance_type: string;
  failure_type?: string;
  technician_assigned: string;
  scheduled_start: string;
  estimated_duration_hours: number;
  estimated_cost: number;
  priority_score?: number;
  optimization_reason?: string;
  urgency_category?: string;
  risk_level?: string;
  primary_risks?: string[];
}

export interface ConfirmScheduleTask {
  product_id: string;
  time_slot: string;
  technician: string;
  maintenance_type: string;
  estimated_downtime: number;
  estimated_cost: number;
}

export interface ConfirmScheduleDay {
  day: string;
  tasks: ConfirmScheduleTask[];
}

export interface ConfirmScheduleRequest {
  schedule_id?: string;
  schedule_data: {
    optimized_schedule: ConfirmScheduleDay[];
  };
}

export function extractDateFromDateTime(dateTimeString: string): string {
  if (!dateTimeString) {
    return new Date().toISOString().split('T')[0];
  }

  if (dateTimeString.includes('T')) {
    return dateTimeString.split('T')[0];
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(dateTimeString)) {
    return dateTimeString;
  }

  const date = new Date(dateTimeString);
  if (!isNaN(date.getTime())) {
    return date.toISOString().split('T')[0];
  }

  return new Date().toISOString().split('T')[0];
}

export function extractTimeSlot(
  dateTimeString: string,
  durationHours: number
): string {
  if (!dateTimeString) {
    return '08:00-12:00';
  }

  const date = new Date(dateTimeString);
  if (isNaN(date.getTime())) {
    return '08:00-12:00';
  }

  const startHours = date.getHours();
  const startMinutes = date.getMinutes();

  const endDate = new Date(
    date.getTime() + (durationHours || 4) * 60 * 60 * 1000
  );
  const endHours = endDate.getHours();
  const endMinutes = endDate.getMinutes();

  const formatTime = (hours: number, minutes: number): string => {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  return `${formatTime(startHours, startMinutes)}-${formatTime(endHours, endMinutes)}`;
}

export function transformScheduleForConfirm(
  items: OptimizedScheduleItem[],
  scheduleId?: string
): ConfirmScheduleRequest {
  const dayMap = new Map<string, ConfirmScheduleTask[]>();

  for (const item of items) {
    const day = extractDateFromDateTime(item.scheduled_start);
    const task: ConfirmScheduleTask = {
      product_id: item.product_id,
      time_slot: extractTimeSlot(
        item.scheduled_start,
        item.estimated_duration_hours
      ),
      technician: item.technician_assigned,
      maintenance_type: item.maintenance_type,
      estimated_downtime: item.estimated_duration_hours,
      estimated_cost: item.estimated_cost,
    };

    if (!dayMap.has(day)) {
      dayMap.set(day, []);
    }
    dayMap.get(day)!.push(task);
  }

  const optimizedSchedule: ConfirmScheduleDay[] = Array.from(dayMap.entries())
    .sort(([dayA], [dayB]) => dayA.localeCompare(dayB))
    .map(([day, tasks]) => ({ day, tasks }));

  const request: ConfirmScheduleRequest = {
    schedule_data: {
      optimized_schedule: optimizedSchedule,
    },
  };

  if (scheduleId) {
    request.schedule_id = scheduleId;
  }

  return request;
}
