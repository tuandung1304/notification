import { AlertSeverity, AlertStatus, type Alert } from '../schemas/alert.schema.js';

const SEVERITY_ICON: Record<AlertSeverity, string> = {
  [AlertSeverity.CRITICAL]: '🔴',
  [AlertSeverity.WARNING]: '🟠',
  [AlertSeverity.INFO]: '🔵',
};

export function alertHeadline(alert: Alert): string {
  const icon = alert.status === AlertStatus.RESOLVED ? '✅' : SEVERITY_ICON[alert.severity];
  const status = alert.status === AlertStatus.RESOLVED ? 'RESOLVED' : alert.severity.toUpperCase();
  return `${icon} [${status}] ${alert.title}`;
}

export function alertLabels(alert: Alert): string {
  return Object.entries(alert.labels)
    .map(([key, value]) => `${key}=${value}`)
    .join(', ');
}
