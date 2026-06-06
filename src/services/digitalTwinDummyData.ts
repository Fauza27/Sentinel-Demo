// import type {
//   MachineListItem,
//   MachineDetailData,
//   MachinePart,
//   TimelineDataPoint,
//   PartDetailData,
//   SparePart,
//   PartTrendDataPoint,
// } from '@/types/digitalTwin';
// import { getHealthColor } from '@/utils/digitalTwin/colors';

// function generateParts(machineId: string, overallHealth: number, failureType: string | null): MachinePart[] {
//   // Determine which part is affected based on failure type
//   const affectedPart = failureType === 'Heat Dissipation Failure' ? 'Cooling System'
//     : failureType === 'Power Failure' ? 'Motor & Power'
//       : failureType === 'Tool Wear Failure' ? 'Spindle & Tool'
//         : failureType === 'Overstrain Failure' ? 'Bearing System'
//           : null;

//   const parts: MachinePart[] = [
//     {
//       part_name: 'Cooling System',
//       health_percentage: affectedPart === 'Cooling System' ? Math.max(15, overallHealth - 20) : Math.min(100, overallHealth + 15),
//       status: affectedPart === 'Cooling System' ? (overallHealth < 40 ? 'Critical' : 'Warning') : 'Normal',
//       color: affectedPart === 'Cooling System' ? (overallHealth < 40 ? '#ef4444' : '#eab308') : '#22c55e',
//       sensor_data: {
//         air_temperature_k: 298.5 + Math.random() * 5,
//         process_temperature_k: 308.2 + Math.random() * 8,
//       },
//       issues: affectedPart === 'Cooling System'
//         ? ['Process temperature exceeding threshold', 'Cooling efficiency degraded']
//         : [],
//     },
//     {
//       part_name: 'Motor & Power',
//       health_percentage: affectedPart === 'Motor & Power' ? Math.max(18, overallHealth - 15) : Math.min(100, overallHealth + 12),
//       status: affectedPart === 'Motor & Power' ? (overallHealth < 40 ? 'Critical' : 'Warning') : 'Normal',
//       color: affectedPart === 'Motor & Power' ? (overallHealth < 40 ? '#ef4444' : '#eab308') : '#22c55e',
//       sensor_data: {
//         power: 65000 + Math.random() * 5000,
//         rotational_speed_rpm: 1450 + Math.floor(Math.random() * 200),
//       },
//       issues: affectedPart === 'Motor & Power'
//         ? ['Power fluctuation detected', 'Voltage instability']
//         : [],
//     },
//     {
//       part_name: 'Spindle & Tool',
//       health_percentage: affectedPart === 'Spindle & Tool' ? Math.max(20, overallHealth - 25) : Math.min(100, overallHealth + 8),
//       status: affectedPart === 'Spindle & Tool' ? (overallHealth < 40 ? 'Critical' : 'Warning') : 'Normal',
//       color: affectedPart === 'Spindle & Tool' ? (overallHealth < 40 ? '#ef4444' : '#eab308') : '#22c55e',
//       sensor_data: {
//         tool_wear_min: affectedPart === 'Spindle & Tool' ? 187 + Math.floor(Math.random() * 50) : 50 + Math.floor(Math.random() * 80),
//         max_tool_wear: 253,
//       },
//       issues: affectedPart === 'Spindle & Tool'
//         ? [`Tool wear approaching limit (${187 + Math.floor(Math.random() * 50)}/253 min)`]
//         : [],
//     },
//     {
//       part_name: 'Bearing System',
//       health_percentage: affectedPart === 'Bearing System' ? Math.max(22, overallHealth - 18) : Math.min(100, overallHealth + 10),
//       status: affectedPart === 'Bearing System' ? (overallHealth < 40 ? 'Critical' : 'Warning') : 'Normal',
//       color: affectedPart === 'Bearing System' ? (overallHealth < 40 ? '#ef4444' : '#eab308') : '#22c55e',
//       sensor_data: {
//         torque_nm: 38 + Math.random() * 12,
//       },
//       issues: affectedPart === 'Bearing System'
//         ? ['Torque strain exceeding normal range', 'Bearing vibration detected']
//         : [],
//     },
//   ];

//   return parts;
// }

// function calculateStatusSummary(parts: MachinePart[]): { critical_parts: number; warning_parts: number; normal_parts: number } {
//   return {
//     critical_parts: parts.filter((p) => p.status === 'Critical').length,
//     warning_parts: parts.filter((p) => p.status === 'Warning').length,
//     normal_parts: parts.filter((p) => p.status === 'Normal').length,
//   };
// }

// function getThumbnailColor(alertLevel: 'Critical' | 'Warning' | null): string {
//   if (alertLevel === 'Critical') return '#ef4444'; // Red
//   if (alertLevel === 'Warning') return '#eab308';  // Yellow
//   return '#22c55e'; // Green (Normal)
// }

// export const DUMMY_MACHINES: MachineListItem[] = [
//   {
//     product_id: 'M65401',
//     type: 'M',
//     overall_health: 65.3,
//     alert_level: 'Warning',
//     probability: 68.5,
//     status_summary: { critical_parts: 0, warning_parts: 1, normal_parts: 3 },
//     thumbnail_color: '#eab308',
//     last_updated: new Date().toISOString(),
//   },
//   {
//     product_id: 'L32102',
//     type: 'L',
//     overall_health: 41.0,
//     alert_level: 'Critical',
//     probability: 82.0,
//     status_summary: { critical_parts: 1, warning_parts: 2, normal_parts: 1 },
//     thumbnail_color: '#ef4444',
//     last_updated: new Date().toISOString(),
//   },
//   {
//     product_id: 'H88903',
//     type: 'H',
//     overall_health: 58.0,
//     alert_level: 'Warning',
//     probability: 78.0,
//     status_summary: { critical_parts: 0, warning_parts: 2, normal_parts: 2 },
//     thumbnail_color: '#eab308',
//     last_updated: new Date().toISOString(),
//   },
//   {
//     product_id: 'M54201',
//     type: 'M',
//     overall_health: 89.0,
//     alert_level: null,
//     probability: 25.0,
//     status_summary: { critical_parts: 0, warning_parts: 0, normal_parts: 4 },
//     thumbnail_color: '#22c55e',
//     last_updated: new Date().toISOString(),
//   },
//   {
//     product_id: 'L67802',
//     type: 'L',
//     overall_health: 92.0,
//     alert_level: null,
//     probability: 22.0,
//     status_summary: { critical_parts: 0, warning_parts: 0, normal_parts: 4 },
//     thumbnail_color: '#22c55e',
//     last_updated: new Date().toISOString(),
//   },
//   {
//     product_id: 'H87213',
//     type: 'H',
//     overall_health: 22.1,
//     alert_level: 'Critical',
//     probability: 89.7,
//     status_summary: { critical_parts: 2, warning_parts: 1, normal_parts: 1 },
//     thumbnail_color: '#ef4444',
//     last_updated: new Date().toISOString(),
//   },
//   {
//     product_id: 'L38294',
//     type: 'L',
//     overall_health: 88.5,
//     alert_level: null,
//     probability: 15.2,
//     status_summary: { critical_parts: 0, warning_parts: 0, normal_parts: 4 },
//     thumbnail_color: '#22c55e',
//     last_updated: new Date().toISOString(),
//   },
//   {
//     product_id: 'M18273',
//     type: 'M',
//     overall_health: 18.4,
//     alert_level: 'Critical',
//     probability: 94.2,
//     status_summary: { critical_parts: 2, warning_parts: 1, normal_parts: 1 },
//     thumbnail_color: '#ef4444',
//     last_updated: new Date().toISOString(),
//   },
// ];

// const MACHINE_FAILURE_TYPES: Record<string, string | null> = {
//   'M65401': 'Tool Wear Failure',
//   'L32102': 'Power Failure',
//   'H88903': 'Tool Wear Failure',
//   'M54201': null,
//   'L67802': null,
//   'H87213': 'Power Failure',
//   'L38294': null,
//   'M18273': 'Heat Dissipation Failure',
// };

// export function getDummyMachineDetail(productId: string): MachineDetailData | null {
//   const machine = DUMMY_MACHINES.find((m) => m.product_id === productId);

//   if (!machine) return null;

//   const failureType = MACHINE_FAILURE_TYPES[productId] || null;
//   const parts = generateParts(productId, machine.overall_health, failureType);

//   return {
//     product_id: machine.product_id,
//     machine_type: machine.type,
//     overall_health: machine.overall_health,
//     parts,
//     predicted_failure: machine.alert_level ? {
//       type: failureType || 'Random Failures',
//       probability: machine.probability,
//       affected_parts: parts
//         .filter((p) => p.status !== 'Normal')
//         .map((p) => p.part_name),
//     } : null,
//     timestamp: machine.last_updated,
//   };
// }

// export function getDummyMachineTimeline(
//   productId: string,
//   days: number = 7,
//   interval: number = 6
// ): TimelineDataPoint[] | null {
//   const machine = DUMMY_MACHINES.find((m) => m.product_id === productId);

//   if (!machine) return null;

//   const timeline: TimelineDataPoint[] = [];
//   const now = new Date();
//   const totalPoints = Math.floor((days * 24) / interval);

//   // Current health is the end state, we work backwards
//   const currentHealth = machine.overall_health;

//   // Determine degradation pattern based on alert level
//   // Critical machines had faster degradation, normal machines are stable
//   const degradationRate = machine.alert_level === 'Critical' ? 0.8
//     : machine.alert_level === 'Warning' ? 0.4
//       : 0.1;

//   // Part names for the machine
//   const partNames = ['Cooling System', 'Motor & Power', 'Spindle & Tool', 'Bearing System'];

//   // Determine which part is most affected based on failure type
//   const failureType = MACHINE_FAILURE_TYPES[productId] || null;
//   const affectedPartIndex = failureType === 'Heat Dissipation Failure' ? 0
//     : failureType === 'Power Failure' ? 1
//       : failureType === 'Tool Wear Failure' ? 2
//         : failureType === 'Overstrain Failure' ? 3
//           : -1;

//   for (let i = 0; i < totalPoints; i++) {
//     // Calculate timestamp (going backwards from now)
//     const pointDate = new Date(now.getTime() - (totalPoints - 1 - i) * interval * 60 * 60 * 1000);

//     // Calculate health at this point (health was better in the past)
//     // Use a non-linear degradation curve for more realistic data
//     const timeProgress = i / (totalPoints - 1); // 0 to 1
//     const degradationFactor = Math.pow(timeProgress, 1.5) * degradationRate * 30;

//     // Starting health was better
//     const startingHealth = Math.min(100, currentHealth + (1 - timeProgress) * degradationRate * 30);
//     const overallHealth = Math.max(0, Math.min(100, startingHealth - degradationFactor * 0.3));

//     // Generate part health data
//     const parts = partNames.map((partName, partIndex) => {
//       // Base health follows overall health with some variation
//       let partHealth = overallHealth + (Math.random() - 0.5) * 10;

//       // Affected part degrades faster
//       if (partIndex === affectedPartIndex) {
//         partHealth = Math.max(0, partHealth - degradationFactor * 0.5);
//       }

//       // Clamp to valid range
//       partHealth = Math.max(0, Math.min(100, partHealth));

//       return {
//         part_name: partName,
//         health_percentage: Math.round(partHealth * 10) / 10,
//         color: getHealthColor(partHealth),
//       };
//     });

//     timeline.push({
//       timestamp: pointDate.toISOString(),
//       overall_health: Math.round(overallHealth * 10) / 10,
//       parts,
//     });
//   }

//   return timeline;
// }

// const SPARE_PARTS_BY_FAILURE: Record<string, SparePart[]> = {
//   'Heat Dissipation Failure': [
//     { name: 'Cooling Fan Assembly', quantity: 1, unit_cost: 450 },
//     { name: 'Thermal Paste', quantity: 2, unit_cost: 25 },
//     { name: 'Heat Sink', quantity: 1, unit_cost: 180 },
//     { name: 'Temperature Sensor', quantity: 2, unit_cost: 75 },
//   ],
//   'Power Failure': [
//     { name: 'Power Supply Unit', quantity: 1, unit_cost: 850 },
//     { name: 'Voltage Regulator', quantity: 2, unit_cost: 120 },
//     { name: 'Capacitor Set', quantity: 1, unit_cost: 95 },
//     { name: 'Power Cable', quantity: 3, unit_cost: 35 },
//   ],
//   'Tool Wear Failure': [
//     { name: 'Cutting Tool Insert', quantity: 4, unit_cost: 125 },
//     { name: 'Tool Holder', quantity: 1, unit_cost: 320 },
//     { name: 'Spindle Bearing', quantity: 2, unit_cost: 280 },
//     { name: 'Collet Set', quantity: 1, unit_cost: 150 },
//   ],
//   'Overstrain Failure': [
//     { name: 'Main Bearing', quantity: 2, unit_cost: 420 },
//     { name: 'Bearing Seal', quantity: 4, unit_cost: 45 },
//     { name: 'Lubricant', quantity: 2, unit_cost: 65 },
//     { name: 'Shaft Coupling', quantity: 1, unit_cost: 280 },
//   ],
// };

// const ROOT_CAUSES: Record<string, Record<string, string>> = {
//   'Cooling System': {
//     'Heat Dissipation Failure': 'Blocked air vents and degraded thermal compound causing insufficient heat transfer',
//     default: 'Minor thermal inefficiency detected',
//   },
//   'Motor & Power': {
//     'Power Failure': 'Voltage fluctuations and capacitor degradation affecting power stability',
//     default: 'Slight power consumption variance',
//   },
//   'Spindle & Tool': {
//     'Tool Wear Failure': 'Extended operation hours and material hardness causing accelerated tool degradation',
//     default: 'Normal tool wear within acceptable limits',
//   },
//   'Bearing System': {
//     'Overstrain Failure': 'Excessive load cycles and insufficient lubrication causing bearing stress',
//     default: 'Minor bearing wear detected',
//   },
// };


// function generatePartTrend(currentHealth: number, isAffected: boolean): PartTrendDataPoint[] {
//   const trend: PartTrendDataPoint[] = [];
//   const now = new Date();
//   const days = 7;

//   // Degradation rate based on whether part is affected
//   const degradationRate = isAffected ? 0.6 : 0.1;

//   for (let i = 0; i < days; i++) {
//     const date = new Date(now.getTime() - (days - 1 - i) * 24 * 60 * 60 * 1000);
//     const timeProgress = i / (days - 1);

//     // Health was better in the past
//     const startingHealth = Math.min(100, currentHealth + (1 - timeProgress) * degradationRate * 25);
//     const health = Math.max(0, Math.min(100, startingHealth + (Math.random() - 0.5) * 5));

//     trend.push({
//       timestamp: date.toISOString(),
//       health: Math.round(health * 10) / 10,
//     });
//   }

//   return trend;
// }

// function calculateRepairCost(spareParts: SparePart[]): number {
//   const partsCost = spareParts.reduce((sum, part) => sum + (part.quantity * (part.unit_cost || 0)), 0);
//   const laborCost = 250; // Base labor cost
//   return partsCost + laborCost;
// }

// export function getDummyPartDetail(productId: string, partName: string): PartDetailData | null {
//   const machineDetail = getDummyMachineDetail(productId);
//   if (!machineDetail) return null;

//   const part = machineDetail.parts.find((p) => p.part_name === partName);
//   if (!part) return null;

//   const failureType = MACHINE_FAILURE_TYPES[productId] || null;
//   const isAffectedPart = part.status !== 'Normal';

//   // Get spare parts based on failure type or default empty
//   let spareParts: SparePart[] = [];
//   if (isAffectedPart && failureType && SPARE_PARTS_BY_FAILURE[failureType]) {
//     spareParts = SPARE_PARTS_BY_FAILURE[failureType];
//   } else if (isAffectedPart) {
//     // Default spare parts for unknown failure
//     spareParts = [
//       { name: 'Diagnostic Service', quantity: 1, unit_cost: 150 },
//       { name: 'General Maintenance Kit', quantity: 1, unit_cost: 200 },
//     ];
//   }

//   // Get root cause
//   const partRootCauses = ROOT_CAUSES[partName] || {};
//   const rootCause = isAffectedPart
//     ? (failureType && partRootCauses[failureType]) || partRootCauses.default || 'Issue detected, further diagnosis required'
//     : null;

//   // Generate 7-day trend
//   const trend7Days = generatePartTrend(part.health_percentage, isAffectedPart);

//   // Calculate repair cost
//   const estimatedRepairCost = isAffectedPart ? calculateRepairCost(spareParts) : 0;

//   return {
//     ...part,
//     spare_parts_needed: spareParts,
//     estimated_repair_cost: estimatedRepairCost,
//     root_cause: rootCause,
//     trend_7_days: trend7Days,
//   };
// }