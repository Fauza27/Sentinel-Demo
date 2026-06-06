// Mock Dashboard Service - No backend required
import {
  mockDashboardOverview,
  mockFailureDistribution,
  mockTrends,
  mockAlerts,
  mockMachines,
} from './mockData';

export interface DashboardOverview {
  machine_status: {
    normal: number;
    critical: number;
    warning: number;
    in_maintenance: number;
    info: number;
  };
  health_metrics: {
    avg_health_score: number;
    avg_failure_probability: number;
    avg_remaining_useful_life: number;
  };
  production_summary: {
    total_production_today: number;
    total_maintenance_cost_month: number;
    total_downtime_hours_month: number;
  };
  timestamp: string;
}

export interface FailureType {
  type: string;
  count: number;
  percentage: number;
}

export interface TrendPoint {
  date: string;
  avg_probability: number;
}

export interface Alert {
  product_id: string;
  type: string;
  alert_level: string;
  failure_type: string;
  probability: number;
  remaining_useful_life: number;
  timestamp: string;
}

export interface MachineSensors {
  air_temperature_k: number;
  rotational_speed_rpm: number;
  torque_nm: number;
}

export interface Machine {
  product_id: string;
  type: string;
  alert_level: string | null;
  sensors: MachineSensors;
  probability: number;
  health_score: number;
  remaining_useful_life: number;
}

export interface ApiResponse<T> {
  status: string;
  data: T;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const DashboardService = {
  getOverview: async (): Promise<ApiResponse<DashboardOverview>> => {
    await delay(300);
    return { status: 'success', data: { ...mockDashboardOverview, timestamp: new Date().toISOString() } };
  },

  getFailureDistribution: async (_days: number = 30): Promise<ApiResponse<{ failure_types: FailureType[] }>> => {
    await delay(200);
    return { status: 'success', data: mockFailureDistribution };
  },

  getTrends: async (_days: number = 7): Promise<ApiResponse<{ trend: TrendPoint[] }>> => {
    await delay(200);
    return { status: 'success', data: mockTrends };
  },

  getAlerts: async (_limit: number = 10): Promise<ApiResponse<{ alerts: Alert[] }>> => {
    await delay(200);
    return { status: 'success', data: mockAlerts };
  },

  getMachines: async (
    _page: number = 1,
    _limit: number = 10,
    _search: string = '',
    _type: string = 'all',
    _status: string = 'all'
  ): Promise<ApiResponse<{ machines: Machine[], pagination: any }>> => {
    await delay(300);
    return { status: 'success', data: mockMachines };
  },
};