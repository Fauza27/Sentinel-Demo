import type { MachineListItem, MachineType, AlertLevel } from '@/types/digitalTwin';

export function filterByType(
  machines: MachineListItem[],
  type: MachineType | null
): MachineListItem[] {
  if (type === null) {
    return machines;
  }
  return machines.filter((machine) => machine.type === type);
}

export function filterByAlertLevel(
  machines: MachineListItem[],
  alertLevel: AlertLevel
): MachineListItem[] {
  if (alertLevel === null) {
    return machines;
  }
  return machines.filter((machine) => machine.alert_level === alertLevel);
}

export function applyFilters(
  machines: MachineListItem[],
  type: MachineType | null,
  alertLevel: AlertLevel
): MachineListItem[] {
  let result = machines;
  result = filterByType(result, type);
  result = filterByAlertLevel(result, alertLevel);
  return result;
}
