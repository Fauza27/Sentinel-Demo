// Mock Simulation Service - No backend required

export interface SimulationRequest {
  product_id: string;
  delay_days: number;
  current_metrics: {
    probability?: number;
    health_score?: number;
    rul?: number;
    [key: string]: number | undefined;
  };
}

export interface SimulationResponse {
  simulation_input: SimulationRequest;
  current_state: {
    probability: number;
    health_score: number;
    rul: number;
    status: string;
  };
  predicted_state_after_delay: {
    probability: number;
    health_score: number;
    rul: number;
    status: string;
  };
  risk_analysis: {
    risk_level: string;
    failure_probability_increase: number;
    critical_threshold_days: number;
  };
  cost_impact: {
    maintenance_cost_now: number;
    maintenance_cost_delayed: number;
    production_loss: number;
    total_cost_increase: number;
  };
  production_impact: {
    downtime_hours: number;
    production_loss_units: number;
    revenue_impact: number;
  };
  cascade_risk: {
    affected_machines: string[];
    cascade_probability: number;
  };
  comparison_scenarios: Array<{
    delay_days: number;
    total_cost: number;
    risk_score: number;
  }>;
  recommendation: {
    action: string;
    priority: string;
    reasoning: string;
  };
}

export interface CompareScenarioRequest {
  scenarios: Array<{
    product_id: string;
    delay_days: number;
    current_metrics: Record<string, number>;
  }>;
}

export interface SimulationHistoryItem {
  id: string;
  product_id: string;
  delay_days: number;
  created_at: string;
  cost_increase: number;
  risk_level: string;
  recommendation: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function simulateMaintenanceDelay(request: SimulationRequest): Promise<SimulationResponse> {
  await delay(800);

  const baseProbability = request.current_metrics.probability || 50;
  const delayFactor = request.delay_days * 5.5;

  return {
    simulation_input: request,
    current_state: {
      probability: baseProbability,
      health_score: request.current_metrics.health_score || 65,
      rul: request.current_metrics.rul || 30,
      status: baseProbability > 70 ? 'Critical' : 'Warning',
    },
    predicted_state_after_delay: {
      probability: Math.min(99, baseProbability + delayFactor),
      health_score: Math.max(5, (request.current_metrics.health_score || 65) - delayFactor * 0.8),
      rul: Math.max(0, (request.current_metrics.rul || 30) - request.delay_days),
      status: 'Critical',
    },
    risk_analysis: {
      risk_level: 'High',
      failure_probability_increase: delayFactor,
      critical_threshold_days: Math.max(1, Math.floor((100 - baseProbability) / 5.5)),
    },
    cost_impact: {
      maintenance_cost_now: 2500000,
      maintenance_cost_delayed: 2500000 + request.delay_days * 1500000,
      production_loss: request.delay_days * 800000,
      total_cost_increase: request.delay_days * 2300000,
    },
    production_impact: {
      downtime_hours: request.delay_days * 8,
      production_loss_units: request.delay_days * 250,
      revenue_impact: request.delay_days * 1200000,
    },
    cascade_risk: {
      affected_machines: ['L99999', 'M67890'],
      cascade_probability: Math.min(80, request.delay_days * 12),
    },
    comparison_scenarios: [
      { delay_days: 0, total_cost: 2500000, risk_score: 25 },
      { delay_days: 3, total_cost: 9400000, risk_score: 55 },
      { delay_days: 7, total_cost: 18600000, risk_score: 85 },
      { delay_days: 14, total_cost: 34700000, risk_score: 99 },
    ],
    recommendation: {
      action: 'Schedule immediate maintenance',
      priority: 'Critical',
      reasoning: `Delaying maintenance by ${request.delay_days} days will increase failure probability by ${delayFactor.toFixed(1)}% and costs by Rp ${(request.delay_days * 2300000).toLocaleString()}.`,
    },
  };
}

export async function compareScenarios(request: CompareScenarioRequest): Promise<any> {
  await delay(600);

  return {
    scenarios: request.scenarios.map((s, i) => ({
      product_id: s.product_id,
      delay_days: s.delay_days,
      predicted_probability: Math.min(99, (s.current_metrics.probability || 50) + s.delay_days * 5),
      estimated_cost: 2500000 + s.delay_days * 1500000,
      risk_level: s.delay_days > 5 ? 'Critical' : s.delay_days > 2 ? 'High' : 'Medium',
      rank: i + 1,
    })),
    best_scenario: request.scenarios[0]?.product_id || 'Unknown',
    recommendation: 'Prioritize machines with highest failure probability first.',
  };
}

export async function getSimulationHistory(): Promise<{
  items: SimulationHistoryItem[];
  total: number;
  page: number;
  limit: number;
}> {
  await delay(300);

  return {
    items: [
      {
        id: '1',
        product_id: 'L12345',
        delay_days: 3,
        created_at: new Date(Date.now() - 86400000).toISOString(),
        cost_increase: 6900000,
        risk_level: 'High → Critical',
        recommendation: 'Immediate maintenance required',
      },
      {
        id: '2',
        product_id: 'M67890',
        delay_days: 5,
        created_at: new Date(Date.now() - 172800000).toISOString(),
        cost_increase: 10500000,
        risk_level: 'Medium → High',
        recommendation: 'Schedule within 24 hours',
      },
    ],
    total: 2,
    page: 1,
    limit: 10,
  };
}

export async function getMachineCurrentMetrics(_productId: string): Promise<{
  probability: number;
  health_score: number;
  rul: number;
  status: string;
}> {
  await delay(200);

  return {
    probability: 65.2,
    health_score: 72.0,
    rul: 18,
    status: 'Warning',
  };
}
