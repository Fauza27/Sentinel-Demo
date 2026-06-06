// Mock Digital Twin Service - No backend required

export interface SensorData {
  [key: string]: number;
}

export interface PartDetail {
  part_name: string;
  health_percentage: number;
  status: string;
  color: string;
  sensor_data: SensorData;
  issues: string[];
}

export interface RiskBreakdown {
  heat_dissipation: number;
  power_failure: number;
  overstrain: number;
  tool_wear: number;
  random_failure: number;
  total_risk_score: number;
}

export interface PredictedFailure {
  type: string;
  probability: number;
  affected_parts: string[];
  risk_breakdown: RiskBreakdown;
}

export interface MachineDetailData {
  product_id: string;
  machine_type: string;
  overall_health: number;
  remaining_useful_life: number;
  parts: PartDetail[];
  predicted_failure: PredictedFailure;
  timestamp: string;
}

export interface TimelineDataPoint {
  timestamp: string;
  overall_health: number;
  parts: {
    part_name: string;
    health_percentage: number;
    color: string;
  }[];
}

export interface StatusSummary {
  critical_parts: number;
  warning_parts: number;
  normal_parts: number;
  total_anomalies: number;
  total_risk_score: number;
}

export interface MachineListItem {
  product_id: string;
  type: 'L' | 'M' | 'H';
  overall_health: number;
  alert_level: 'Critical' | 'Warning' | null;
  probability: number;
  status_summary: StatusSummary;
  thumbnail_color: string;
  last_updated: string;
}

export interface PaginationMeta {
  current_page: number;
  total_pages: number;
  total_items: number;
  items_per_page: number;
}

export interface DigitalTwinResponse {
  status: string;
  data: {
    machines: MachineListItem[];
    pagination: PaginationMeta;
  };
}

export interface SpareParts {
  [key: string]: number;
}

export interface MaintenanceRecord {
  ticket_id: string;
  timestamp: string;
  maintenance_type: string;
  failure_type: string;
  maintenance_cost: number;
  downtime_hours: number;
  technician_assigned: string;
  spare_parts_needed: SpareParts;
  root_cause: string;
}

export interface MaintenanceHistoryResponse {
  status: string;
  data: {
    product_id: string;
    maintenance_history: MaintenanceRecord[];
    upcoming_scheduled: any[];
    total_maintenance_count: number;
    total_cost: number;
  };
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const MOCK_DT_MACHINES: MachineListItem[] = [
  {
    product_id: 'L12345', type: 'L', overall_health: 35, alert_level: 'Critical', probability: 85.5,
    status_summary: { critical_parts: 2, warning_parts: 1, normal_parts: 3, total_anomalies: 3, total_risk_score: 4 },
    thumbnail_color: '#ef4444', last_updated: new Date().toISOString(),
  },
  {
    product_id: 'M67890', type: 'M', overall_health: 65, alert_level: 'Warning', probability: 65.2,
    status_summary: { critical_parts: 0, warning_parts: 2, normal_parts: 4, total_anomalies: 2, total_risk_score: 2 },
    thumbnail_color: '#f97316', last_updated: new Date().toISOString(),
  },
  {
    product_id: 'H54321', type: 'H', overall_health: 75, alert_level: 'Warning', probability: 55.0,
    status_summary: { critical_parts: 0, warning_parts: 1, normal_parts: 5, total_anomalies: 1, total_risk_score: 1 },
    thumbnail_color: '#eab308', last_updated: new Date().toISOString(),
  },
  {
    product_id: 'L99999', type: 'L', overall_health: 95, alert_level: null, probability: 12.0,
    status_summary: { critical_parts: 0, warning_parts: 0, normal_parts: 6, total_anomalies: 0, total_risk_score: 0 },
    thumbnail_color: '#22c55e', last_updated: new Date().toISOString(),
  },
];

export const DigitalTwinService = {
  getMachines: async (
    page: number = 1,
    limit: number = 8,
    _search: string = '',
    _type: string = 'all',
    _alertLevel: string = 'all',
    _sortBy: string = 'health_score',
    _sortOrder: 'asc' | 'desc' = 'asc',
    _signal?: AbortSignal
  ): Promise<DigitalTwinResponse> => {
    await delay(400);

    return {
      status: 'success',
      data: {
        machines: MOCK_DT_MACHINES.slice((page - 1) * limit, page * limit),
        pagination: { current_page: page, total_pages: 1, total_items: MOCK_DT_MACHINES.length, items_per_page: limit },
      },
    };
  },

  getMachineDetail: async (productId: string): Promise<{ status: string; data: MachineDetailData }> => {
    await delay(500);

    const machine = MOCK_DT_MACHINES.find(m => m.product_id === productId) || MOCK_DT_MACHINES[0];

    return {
      status: 'success',
      data: {
        product_id: machine.product_id,
        machine_type: machine.type === 'L' ? 'Low Quality' : machine.type === 'M' ? 'Medium Quality' : 'High Quality',
        overall_health: machine.overall_health,
        remaining_useful_life: machine.probability > 70 ? 2 : machine.probability > 50 ? 15 : 200,
        parts: [
          { part_name: 'Motor', health_percentage: machine.overall_health + 5, status: machine.overall_health < 50 ? 'Critical' : 'Normal', color: machine.overall_health < 50 ? '#ef4444' : '#22c55e', sensor_data: { rpm: 1520, vibration: 2.1 }, issues: machine.overall_health < 50 ? ['Overheating detected'] : [] },
          { part_name: 'Spindle', health_percentage: machine.overall_health - 5, status: machine.overall_health < 60 ? 'Warning' : 'Normal', color: machine.overall_health < 60 ? '#f97316' : '#22c55e', sensor_data: { torque: 42.5, wear: 120 }, issues: [] },
          { part_name: 'Cooling System', health_percentage: machine.overall_health + 10, status: 'Normal', color: '#22c55e', sensor_data: { temp: 301.5, flow_rate: 95 }, issues: [] },
          { part_name: 'Tool Holder', health_percentage: Math.max(20, machine.overall_health - 15), status: machine.overall_health < 50 ? 'Critical' : 'Normal', color: machine.overall_health < 50 ? '#ef4444' : '#22c55e', sensor_data: { wear_min: 185, grip_force: 88 }, issues: machine.overall_health < 50 ? ['Tool wear approaching limit'] : [] },
          { part_name: 'Power Unit', health_percentage: machine.overall_health, status: 'Normal', color: '#22c55e', sensor_data: { power: 58500, voltage: 380 }, issues: [] },
          { part_name: 'Control Board', health_percentage: 92, status: 'Normal', color: '#22c55e', sensor_data: { cpu_temp: 55, memory_usage: 62 }, issues: [] },
        ],
        predicted_failure: {
          type: machine.probability > 70 ? 'Heat Dissipation Failure' : 'Tool Wear Failure',
          probability: machine.probability,
          affected_parts: machine.probability > 70 ? ['Motor', 'Cooling System'] : ['Tool Holder', 'Spindle'],
          risk_breakdown: { heat_dissipation: 2, power_failure: 1, overstrain: 0, tool_wear: 1, random_failure: 0, total_risk_score: machine.status_summary.total_risk_score },
        },
        timestamp: new Date().toISOString(),
      },
    };
  },

  getTimeline: async (productId: string, days: number = 7, _interval: string = 'daily'): Promise<{ status: string; data: { timeline: TimelineDataPoint[] } }> => {
    await delay(300);

    const timeline: TimelineDataPoint[] = [];
    for (let i = days; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      const baseHealth = productId === 'L12345' ? 40 : productId === 'M67890' ? 70 : 85;
      const health = baseHealth + Math.sin(i * 0.5) * 5;

      timeline.push({
        timestamp: date.toISOString(),
        overall_health: Math.round(health),
        parts: [
          { part_name: 'Motor', health_percentage: Math.round(health + 5), color: health < 50 ? '#ef4444' : '#22c55e' },
          { part_name: 'Spindle', health_percentage: Math.round(health - 5), color: health < 60 ? '#f97316' : '#22c55e' },
          { part_name: 'Tool Holder', health_percentage: Math.round(health - 10), color: health < 50 ? '#ef4444' : '#22c55e' },
        ],
      });
    }

    return { status: 'success', data: { timeline } };
  },

  getMaintenanceHistory: async (productId: string, _limit: number = 5): Promise<MaintenanceHistoryResponse> => {
    await delay(300);

    return {
      status: 'success',
      data: {
        product_id: productId,
        maintenance_history: [
          {
            ticket_id: 'TKT-HIST-001', timestamp: new Date(Date.now() - 30 * 86400000).toISOString(),
            maintenance_type: 'Corrective', failure_type: 'Tool Wear Failure', maintenance_cost: 1800000,
            downtime_hours: 4, technician_assigned: 'Andi Pratama', spare_parts_needed: { 'Cutting Tool': 2 },
            root_cause: 'Normal wear and tear after 200+ hours of operation',
          },
          {
            ticket_id: 'TKT-HIST-002', timestamp: new Date(Date.now() - 60 * 86400000).toISOString(),
            maintenance_type: 'Preventive', failure_type: 'Heat Dissipation Failure', maintenance_cost: 2200000,
            downtime_hours: 3, technician_assigned: 'Budi Santoso', spare_parts_needed: { 'Cooling Fan': 1, 'Thermal Paste': 1 },
            root_cause: 'Scheduled cooling system overhaul',
          },
        ],
        upcoming_scheduled: [],
        total_maintenance_count: 2,
        total_cost: 4000000,
      },
    };
  },
};