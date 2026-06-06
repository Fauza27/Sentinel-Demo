export const STATUS_COLORS = {
  critical: "#ef4444", // Red - health < 30%
  orange: "#f97316", // Orange - health 30-50%
  warning: "#eab308", // Yellow - health 50-70%
  normal: "#22c55e", // Green - health > 70%
} as const;

export const ALERT_COLORS = {
  Critical: "#ef4444",
  Warning: "#eab308",
  Normal: "#22c55e",
} as const;

export type StatusColorKey = keyof typeof STATUS_COLORS;
export type AlertColorKey = keyof typeof ALERT_COLORS;

export function getHealthColor(health: number): string {
  const clampedHealth = Math.max(0, Math.min(100, health));

  if (clampedHealth > 50) {
    return STATUS_COLORS.normal; // Green (> 50%)
  } else if (clampedHealth > 30) {
    return STATUS_COLORS.warning; // Yellow (30-50%)
  } else {
    return STATUS_COLORS.critical; // Red (< 30%)
  }
}

export function getAlertColor(alertLevel: "Critical" | "Warning" | null): string {
  if (alertLevel === "Critical") {
    return ALERT_COLORS.Critical;
  } else if (alertLevel === "Warning") {
    return ALERT_COLORS.Warning;
  } else {
    return ALERT_COLORS.Normal;
  }
}

export function getHealthStatus(health: number): "Normal" | "Warning" | "Critical" {
  const clampedHealth = Math.max(0, Math.min(100, health));

  if (clampedHealth > 70) {
    return "Normal";
  } else if (clampedHealth >= 30) {
    return "Warning";
  } else {
    return "Critical";
  }
}
