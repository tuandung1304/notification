import { AlertSeverity, AlertStatus, type Alert } from '../schemas/alert.schema.js';
import type { AlertmanagerPayload } from '../schemas/sources/alertmanager.schema.js';

const SEVERITY_BY_LABEL: Record<string, AlertSeverity> = {
  critical: AlertSeverity.CRITICAL,
  error: AlertSeverity.CRITICAL,
  high: AlertSeverity.CRITICAL,
  warning: AlertSeverity.WARNING,
  warn: AlertSeverity.WARNING,
  info: AlertSeverity.INFO,
};

/** Alertmanager sends a zero time for alerts that have not ended. */
function toTimestamp(value?: string): string | undefined {
  if (!value || value.startsWith('0001-01-01')) return undefined;
  return value;
}

function toUrl(value?: string): string | undefined {
  return value && URL.canParse(value) ? value : undefined;
}

export function mapAlertmanagerPayload(payload: AlertmanagerPayload): Alert[] {
  return payload.alerts.map((alert) => {
    const labels = { ...payload.commonLabels, ...alert.labels };
    const annotations = { ...payload.commonAnnotations, ...alert.annotations };

    return {
      source: 'alertmanager',
      title: annotations.summary ?? labels.alertname ?? 'Alertmanager alert',
      description: annotations.description,
      severity: SEVERITY_BY_LABEL[labels.severity?.toLowerCase() ?? ''] ?? AlertSeverity.WARNING,
      status: alert.status === 'resolved' ? AlertStatus.RESOLVED : AlertStatus.FIRING,
      fingerprint: alert.fingerprint,
      labels,
      url: toUrl(alert.generatorURL),
      startsAt: toTimestamp(alert.startsAt),
      endsAt: toTimestamp(alert.endsAt),
    };
  });
}
