import type { TechnicianAvailability } from '../types/tickets';

export const FALLBACK_TECHNICIANS: TechnicianAvailability[] = [
  {
    name: 'Fajar Rahman',
    available: true,
    skill: 'Electrical',
    currentTask: undefined,
    nextFree: undefined,
    available_slots: []
  },
  {
    name: 'Gita Permata',
    available: true,
    skill: 'Mechanical',
    currentTask: undefined,
    nextFree: undefined,
    available_slots: []
  },
  {
    name: 'Hendra Wijaya',
    available: true,
    skill: 'Hydraulic',
    currentTask: undefined,
    nextFree: undefined,
    available_slots: []
  },
  {
    name: 'Indra Kusuma',
    available: false,
    skill: 'Electronics',
    currentTask: 'Maintenance on PUMP-001',
    nextFree: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    available_slots: []
  },
  {
    name: 'Joko Santoso',
    available: true,
    skill: 'Pneumatic',
    currentTask: undefined,
    nextFree: undefined,
    available_slots: []
  }
];
