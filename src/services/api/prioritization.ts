// Mock Prioritization Service - No backend required
import { mockMachines } from './mockData';

export interface PriorityQueueItem {
  rank: number;
  product_id: string;
  type: string;
  priority_score: number;
  urgency_category: string;
  business_impact_level: string;
  metrics: {
    probability: number;
    health_score: number;
    remaining_useful_life: number;
    production_output: number;
  };
  cost_impact: {
    estimated_maintenance_cost: number;
    estimated_production_loss: number;
    total_estimated_cost: number;
  };
  failure_prediction: {
    predicted_failure_type: string;
    cascade_risk: number;
    severity: string;
  };
  recommended_action_within_hours: number;
  technician_required: string;
  spare_parts_availability: string;
}

export interface PriorityQueueResponse {
  status: string;
  data: {
    priority_queue: PriorityQueueItem[];
    summary: {
      total_machines_needing_maintenance: number;
      immediate_action_count: number;
      today_action_count: number;
      this_week_action_count: number;
      low_priority_count: number;
    };
    pagination: {
      current_page: number;
      total_pages: number;
      total_items: number;
      items_per_page: number;
    };
  };
}

export interface RecommendedMachine {
  product_id: string;
  priority_score: number;
  probability: number;
  total_risk_score: number;
  primary_risks: string[];
  failure_type: string;
}

export interface RiskBreakdown {
  heat: number;
  power: number;
  overstrain: number;
  tool_wear: number;
  random: number;
}

export interface UrgencyCategory {
  category: string;
  machines: RecommendedMachine[];
  total_cost: number;
  total_downtime: number;
  risk_level: string;
  risk_breakdown: RiskBreakdown;
  total_machines: number;
}

export interface RecommendationsResponse {
  status: string;
  data: {
    immediate: UrgencyCategory;
    today: UrgencyCategory;
    this_week: UrgencyCategory;
  };
}

export interface ResourcesResponse {
  status: string;
  data: {
    technicians_needed: Array<{
      skill: string;
      count_needed: number;
      available: string[];
      assigned: number;
      available_slots: number;
    }>;
    cost_summary: {
      total_estimated_maintenance_cost: number;
      total_parts_cost: number;
      total_labor_cost: number;
    };
    time_summary: {
      total_estimated_downtime: number;
      total_working_hours: number;
      estimated_completion_days: number;
    };
    spare_parts_inventory: Array<{
      part_name: string;
      needed: number;
      available: number;
      status: string;
    }>;
  };
}

export interface DistributionResponse {
  status: string;
  data: {
    distribution: Array<{
      category: string;
      count: number;
      percentage: number;
      color: string;
    }>;
    total_machines: number;
  };
}

export interface PriorityQueueFilters {
  minPriority?: number;
  businessImpact?: string;
  severity?: string;
  urgency?: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const MOCK_QUEUE: PriorityQueueItem[] = [
  {
    rank: 1,
    product_id: 'L12345',
    type: 'Low Quality',
    priority_score: 95.5,
    urgency_category: 'IMMEDIATE',
    business_impact_level: 'Critical',
    metrics: { probability: 85.5, health_score: 35.0, remaining_useful_life: 2, production_output: 120 },
    cost_impact: { estimated_maintenance_cost: 2500000, estimated_production_loss: 5000000, total_estimated_cost: 7500000 },
    failure_prediction: { predicted_failure_type: 'Heat Dissipation Failure', cascade_risk: 45, severity: 'Critical' },
    recommended_action_within_hours: 4,
    technician_required: 'Thermal Specialist',
    spare_parts_availability: 'In Stock',
  },
  {
    rank: 2,
    product_id: 'M67890',
    type: 'Medium Quality',
    priority_score: 75.2,
    urgency_category: 'TODAY',
    business_impact_level: 'High',
    metrics: { probability: 65.2, health_score: 65.0, remaining_useful_life: 15, production_output: 200 },
    cost_impact: { estimated_maintenance_cost: 1800000, estimated_production_loss: 3000000, total_estimated_cost: 4800000 },
    failure_prediction: { predicted_failure_type: 'Tool Wear Failure', cascade_risk: 20, severity: 'High' },
    recommended_action_within_hours: 24,
    technician_required: 'Mechanical Technician',
    spare_parts_availability: 'In Stock',
  },
  {
    rank: 3,
    product_id: 'H54321',
    type: 'High Quality',
    priority_score: 55.0,
    urgency_category: 'THIS WEEK',
    business_impact_level: 'Medium',
    metrics: { probability: 55.0, health_score: 75.0, remaining_useful_life: 20, production_output: 350 },
    cost_impact: { estimated_maintenance_cost: 1200000, estimated_production_loss: 2000000, total_estimated_cost: 3200000 },
    failure_prediction: { predicted_failure_type: 'Power Failure', cascade_risk: 10, severity: 'Medium' },
    recommended_action_within_hours: 168,
    technician_required: 'Electrical Engineer',
    spare_parts_availability: 'In Stock',
  },
  {
    rank: 4,
    product_id: 'L99999',
    type: 'Low Quality',
    priority_score: 25.0,
    urgency_category: 'LOW PRIORITY',
    business_impact_level: 'Low',
    metrics: { probability: 12.0, health_score: 95.0, remaining_useful_life: 200, production_output: 150 },
    cost_impact: { estimated_maintenance_cost: 500000, estimated_production_loss: 200000, total_estimated_cost: 700000 },
    failure_prediction: { predicted_failure_type: 'Random Failures', cascade_risk: 2, severity: 'Low' },
    recommended_action_within_hours: 720,
    technician_required: 'General Technician',
    spare_parts_availability: 'In Stock',
  },
];

export async function getPriorityQueue(
  page: number = 1,
  limit: number = 10,
  _filters?: PriorityQueueFilters
): Promise<PriorityQueueResponse> {
  await delay(400);

  return {
    status: 'success',
    data: {
      priority_queue: MOCK_QUEUE.slice((page - 1) * limit, page * limit),
      summary: {
        total_machines_needing_maintenance: 4,
        immediate_action_count: 1,
        today_action_count: 1,
        this_week_action_count: 1,
        low_priority_count: 1,
      },
      pagination: {
        current_page: page,
        total_pages: 1,
        total_items: 4,
        items_per_page: limit,
      },
    },
  };
}

export async function getRecommendations(): Promise<RecommendationsResponse> {
  await delay(400);

  return {
    status: 'success',
    data: {
      immediate: {
        category: 'IMMEDIATE',
        machines: [
          { product_id: 'L12345', priority_score: 95.5, probability: 85.5, total_risk_score: 4, primary_risks: ['HDF', 'PWF'], failure_type: 'Heat Dissipation Failure' },
        ],
        total_cost: 7500000,
        total_downtime: 8,
        risk_level: 'Critical',
        risk_breakdown: { heat: 3, power: 1, overstrain: 0, tool_wear: 0, random: 0 },
        total_machines: 1,
      },
      today: {
        category: 'TODAY',
        machines: [
          { product_id: 'M67890', priority_score: 75.2, probability: 65.2, total_risk_score: 2, primary_risks: ['TWF'], failure_type: 'Tool Wear Failure' },
        ],
        total_cost: 4800000,
        total_downtime: 4,
        risk_level: 'High',
        risk_breakdown: { heat: 0, power: 0, overstrain: 0, tool_wear: 2, random: 0 },
        total_machines: 1,
      },
      this_week: {
        category: 'THIS WEEK',
        machines: [
          { product_id: 'H54321', priority_score: 55.0, probability: 55.0, total_risk_score: 1, primary_risks: ['PWF'], failure_type: 'Power Failure' },
        ],
        total_cost: 3200000,
        total_downtime: 2,
        risk_level: 'Medium',
        risk_breakdown: { heat: 0, power: 1, overstrain: 0, tool_wear: 0, random: 0 },
        total_machines: 1,
      },
    },
  };
}

export async function getResources(_machineIds?: string[]): Promise<ResourcesResponse> {
  await delay(300);

  return {
    status: 'success',
    data: {
      technicians_needed: [
        { skill: 'Thermal Specialist', count_needed: 1, available: ['Budi Santoso', 'Siti Rahayu'], assigned: 0, available_slots: 4 },
        { skill: 'Mechanical Technician', count_needed: 1, available: ['Andi Pratama', 'Dewi Lestari', 'Eko Wijaya'], assigned: 1, available_slots: 6 },
        { skill: 'Electrical Engineer', count_needed: 1, available: ['Fajar Rahman', 'Gita Permata'], assigned: 0, available_slots: 3 },
      ],
      cost_summary: { total_estimated_maintenance_cost: 5500000, total_parts_cost: 3200000, total_labor_cost: 2300000 },
      time_summary: { total_estimated_downtime: 14, total_working_hours: 20, estimated_completion_days: 3 },
      spare_parts_inventory: [
        { part_name: 'Cooling Fan Assembly', needed: 2, available: 5, status: 'In Stock' },
        { part_name: 'Cutting Tool Insert', needed: 3, available: 10, status: 'In Stock' },
        { part_name: 'Power Supply Unit', needed: 1, available: 2, status: 'In Stock' },
      ],
    },
  };
}

export async function getDistribution(): Promise<DistributionResponse> {
  await delay(200);

  return {
    status: 'success',
    data: {
      distribution: [
        { category: 'IMMEDIATE', count: 5, percentage: 7.1, color: '#ef4444' },
        { category: 'TODAY', count: 10, percentage: 14.3, color: '#f97316' },
        { category: 'THIS WEEK', count: 15, percentage: 21.4, color: '#eab308' },
        { category: 'LOW PRIORITY', count: 40, percentage: 57.1, color: '#22c55e' },
      ],
      total_machines: 70,
    },
  };
}

export async function getMachineIdsForOptimization(_limit: number = 100): Promise<string[]> {
  await delay(200);
  return MOCK_QUEUE.map(item => item.product_id);
}

export interface TechniciansResponse {
  status: string;
  data: {
    technicians_by_skill: Record<string, string[]>;
    all_technicians: string[];
    skill_requirements: Record<string, string>;
  };
}

export async function getAvailableTechnicians(): Promise<TechniciansResponse> {
  await delay(200);

  return {
    status: 'success',
    data: {
      technicians_by_skill: {
        'Thermal Specialist': ['Budi Santoso', 'Siti Rahayu'],
        'Mechanical Technician': ['Andi Pratama', 'Dewi Lestari', 'Eko Wijaya'],
        'Electrical Engineer': ['Fajar Rahman', 'Gita Permata'],
        'Senior Mechanical Engineer': ['Hendra Kusuma'],
        'General Technician': ['Iqbal Maulana', 'Joko Susilo', 'Kiki Amalia'],
      },
      all_technicians: [
        'Budi Santoso', 'Siti Rahayu', 'Andi Pratama', 'Dewi Lestari', 'Eko Wijaya',
        'Fajar Rahman', 'Gita Permata', 'Hendra Kusuma', 'Iqbal Maulana', 'Joko Susilo', 'Kiki Amalia',
      ],
      skill_requirements: {
        'Heat Dissipation Failure': 'Thermal Specialist',
        'Tool Wear Failure': 'Mechanical Technician',
        'Power Failure': 'Electrical Engineer',
        'Overstrain Failure': 'Senior Mechanical Engineer',
        'Random Failures': 'General Technician',
      },
    },
  };
}

export async function getTechnicianNames(): Promise<string[]> {
  const response = await getAvailableTechnicians();
  return response.data.all_technicians;
}

export interface MachineDetails {
  urgencyCategory: string;
  riskLevel: string;
  failureType: string;
  primaryRisks: string[];
}

export interface MachineIdsFromRecommendationsResult {
  machineIds: string[];
  machineDetails: Map<string, MachineDetails>;
}

export async function getMachineIdsFromRecommendations(): Promise<MachineIdsFromRecommendationsResult> {
  const response = await getRecommendations();

  const machineIds: string[] = [];
  const machineDetails = new Map<string, MachineDetails>();

  const categories = ['immediate', 'today', 'this_week'] as const;

  for (const categoryKey of categories) {
    const category = response.data[categoryKey];
    for (const machine of category.machines) {
      machineIds.push(machine.product_id);
      machineDetails.set(machine.product_id, {
        urgencyCategory: category.category,
        riskLevel: category.risk_level,
        failureType: machine.failure_type,
        primaryRisks: machine.primary_risks,
      });
    }
  }

  return { machineIds, machineDetails };
}
