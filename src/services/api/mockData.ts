export const mockDashboardOverview = {
  machine_status: {
    normal: 45,
    critical: 5,
    warning: 15,
    in_maintenance: 3,
    info: 2,
  },
  health_metrics: {
    avg_health_score: 82.5,
    avg_failure_probability: 14.2,
    avg_remaining_useful_life: 145,
  },
  production_summary: {
    total_production_today: 12500,
    total_maintenance_cost_month: 25000000,
    total_downtime_hours_month: 45,
  },
  timestamp: new Date().toISOString(),
};

export const mockFailureDistribution = {
  failure_types: [
    { type: 'Heat Dissipation Failure', count: 12, percentage: 30 },
    { type: 'Tool Wear Failure', count: 15, percentage: 37.5 },
    { type: 'Power Failure', count: 8, percentage: 20 },
    { type: 'Overstrain Failure', count: 4, percentage: 10 },
    { type: 'Random Failures', count: 1, percentage: 2.5 },
  ]
};

export const mockTrends = {
  trend: [
    { date: '2025-12-01', avg_probability: 12.5 },
    { date: '2025-12-02', avg_probability: 13.0 },
    { date: '2025-12-03', avg_probability: 12.8 },
    { date: '2025-12-04', avg_probability: 14.5 },
    { date: '2025-12-05', avg_probability: 15.2 },
    { date: '2025-12-06', avg_probability: 14.2 },
  ]
};

export const mockAlerts = {
  alerts: [
    {
      product_id: 'L12345',
      type: 'Low Quality',
      alert_level: 'Critical',
      failure_type: 'Heat Dissipation Failure',
      probability: 85.5,
      remaining_useful_life: 2,
      timestamp: new Date().toISOString(),
    },
    {
      product_id: 'M67890',
      type: 'Medium Quality',
      alert_level: 'Warning',
      failure_type: 'Tool Wear Failure',
      probability: 65.2,
      remaining_useful_life: 15,
      timestamp: new Date().toISOString(),
    },
    {
      product_id: 'H54321',
      type: 'High Quality',
      alert_level: 'Warning',
      failure_type: 'Power Failure',
      probability: 55.0,
      remaining_useful_life: 20,
      timestamp: new Date().toISOString(),
    }
  ]
};

export const mockMachines = {
  machines: [
    {
      product_id: 'L12345',
      type: 'Low Quality',
      alert_level: 'Critical',
      sensors: {
        air_temperature_k: 305.2,
        rotational_speed_rpm: 1450,
        torque_nm: 55.5,
      },
      probability: 85.5,
      health_score: 35.0,
      remaining_useful_life: 2,
    },
    {
      product_id: 'M67890',
      type: 'Medium Quality',
      alert_level: 'Warning',
      sensors: {
        air_temperature_k: 300.1,
        rotational_speed_rpm: 1520,
        torque_nm: 45.2,
      },
      probability: 65.2,
      health_score: 65.0,
      remaining_useful_life: 15,
    },
    {
      product_id: 'H54321',
      type: 'High Quality',
      alert_level: 'Warning',
      sensors: {
        air_temperature_k: 298.5,
        rotational_speed_rpm: 1600,
        torque_nm: 40.5,
      },
      probability: 55.0,
      health_score: 75.0,
      remaining_useful_life: 20,
    },
    {
      product_id: 'L99999',
      type: 'Low Quality',
      alert_level: null,
      sensors: {
        air_temperature_k: 295.0,
        rotational_speed_rpm: 1550,
        torque_nm: 35.0,
      },
      probability: 12.0,
      health_score: 95.0,
      remaining_useful_life: 200,
    }
  ],
  pagination: {
    total: 4,
    page: 1,
    limit: 10,
    pages: 1
  }
};

export const mockTickets = {
  tickets: [
    {
      ticket_id: 'TKT-12345',
      product_id: 'L12345',
      scheduled_time: new Date(Date.now() + 86400000).toISOString(),
      status: 'scheduled',
      priority: 'high',
      technician_id: 'Tech-01',
      technician_name: 'Budi Santoso',
      estimated_duration_hours: 4.5,
      description: 'Replace cooling fan and check heatsink.',
    },
    {
      ticket_id: 'TKT-67890',
      product_id: 'M67890',
      scheduled_time: new Date(Date.now() + 172800000).toISOString(),
      status: 'in_progress',
      priority: 'medium',
      technician_id: 'Tech-02',
      technician_name: 'Andi Pratama',
      estimated_duration_hours: 2.0,
      description: 'Replace worn out cutting tool.',
    }
  ],
  pagination: {
    total: 2,
    page: 1,
    limit: 10,
    pages: 1
  }
};

export const mockSimulationDelay = {
  data: {
    product_id: "L12345",
    original_state: {
      probability: 85.5,
      risk_level: "Critical",
      estimated_cost: 2500000,
    },
    simulated_state: {
      delay_days: 3,
      new_probability: 98.5,
      new_risk_level: "Critical (Imminent Failure)",
      new_estimated_cost: 7500000,
      cost_increase_percentage: 200,
    },
    recommendation: "Immediate action required. Delaying maintenance by 3 days will result in a 200% increase in repair costs and near-certain failure."
  }
};

export const mockSimulationCompare = {
  data: {
    scenarios: [
      {
        scenario_name: "Immediate Action",
        total_cost: 5000000,
        average_downtime_hours: 8,
        machines_at_risk: 0
      },
      {
        scenario_name: "Delay by 5 days",
        total_cost: 15000000,
        average_downtime_hours: 32,
        machines_at_risk: 3
      }
    ],
    best_scenario: "Immediate Action",
    cost_difference: 10000000
  }
};

export const mockPrioritizationQueue = {
  data: {
    queue: [
      {
        product_id: 'L12345',
        priority_score: 95.5,
        urgency_level: 'Immediate',
        failure_type: 'Heat Dissipation Failure',
        probability: 85.5,
        remaining_useful_life: 2,
      },
      {
        product_id: 'M67890',
        priority_score: 75.2,
        urgency_level: 'Today',
        failure_type: 'Tool Wear Failure',
        probability: 65.2,
        remaining_useful_life: 15,
      }
    ],
    timestamp: new Date().toISOString()
  }
};

export const mockPrioritizationRecommendations = {
  data: {
    recommendations: [
      {
        product_id: 'L12345',
        action: 'Schedule immediate cooling system maintenance',
        reasoning: 'High priority score (95.5) due to imminent Heat Dissipation Failure. Delaying will cost 3x more.',
        estimated_cost_saving: 5000000,
        recommended_technician: 'Thermal Specialist'
      },
      {
        product_id: 'M67890',
        action: 'Schedule tool replacement within 24 hours',
        reasoning: 'Tool wear is reaching critical limits. Probability of failure is 65.2%.',
        estimated_cost_saving: 2000000,
        recommended_technician: 'Mechanical Technician'
      }
    ]
  }
};

export const mockPrioritizationOptimize = {
  data: {
    optimized_schedule: [
      {
        product_id: 'L12345',
        scheduled_time: new Date(Date.now() + 3600000).toISOString(),
        technician: 'Budi Santoso',
        priority: 'high'
      },
      {
        product_id: 'M67890',
        scheduled_time: new Date(Date.now() + 86400000).toISOString(),
        technician: 'Andi Pratama',
        priority: 'medium'
      }
    ],
    metrics: {
      total_machines_scheduled: 2,
      total_estimated_duration: 6.5,
      conflict_resolved: 1
    }
  }
};

export const mockUser = {
  status: 'success',
  data: {
    id: 1,
    username: 'operator1',
    email: 'operator1@sentinel.com',
    fullName: 'Demo Operator',
    role: 'operator',
  }
};

export const mockChatThreads = {
  status: 'success',
  data: {
    threads: [
      {
        thread_id: 'thread-demo-1',
        title: 'Maintenance L12345',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date(Date.now() - 86400000).toISOString(),
        is_active: true,
      },
      {
        thread_id: 'thread-demo-2',
        title: 'Report Summary',
        created_at: new Date(Date.now() - 172800000).toISOString(),
        updated_at: new Date(Date.now() - 172800000).toISOString(),
        is_active: true,
      }
    ],
    total: 2
  }
};

export const mockChatHistory = {
  status: 'success',
  data: {
    thread: { thread_id: 'thread-demo-1' },
    messages: [
      {
        role: 'user',
        content: 'Berapa probabilitas kegagalan mesin L12345?',
        created_at: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        role: 'assistant',
        content: 'Mesin **L12345** memiliki probabilitas kegagalan sebesar **85.5%** dengan jenis **Heat Dissipation Failure**. Segera jadwalkan maintenance.',
        created_at: new Date(Date.now() - 3590000).toISOString(),
        metadata: {
          intent: 'simple_query',
          confidence_score: 0.95
        }
      }
    ],
    total_messages: 2
  }
};
