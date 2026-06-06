import type { MachineListItem, SortOrderOption } from '@/types/digitalTwin';

export function sortByHealthScore(
  machines: MachineListItem[],
  order: SortOrderOption = 'asc'
): MachineListItem[] {
  return [...machines].sort((a, b) => {
    const diff = a.overall_health - b.overall_health;
    return order === 'asc' ? diff : -diff;
  });
}

export function sortByProbability(
  machines: MachineListItem[],
  order: SortOrderOption = 'asc'
): MachineListItem[] {
  return [...machines].sort((a, b) => {
    const diff = a.probability - b.probability;
    return order === 'asc' ? diff : -diff;
  });
}

export function sortMachines(
  machines: MachineListItem[],
  sortBy: 'health_score' | 'probability',
  order: SortOrderOption = 'asc'
): MachineListItem[] {
  if (sortBy === 'health_score') {
    return sortByHealthScore(machines, order);
  }
  return sortByProbability(machines, order);
}
