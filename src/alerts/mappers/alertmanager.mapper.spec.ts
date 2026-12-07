import { AlertSeverity, AlertStatus } from '../schemas/alert.schema.js';
import { alertmanagerPayloadSchema } from '../schemas/sources/alertmanager.schema.js';
import { mapAlertmanagerPayload } from './alertmanager.mapper.js';

describe('mapAlertmanagerPayload', () => {
  const payload = alertmanagerPayloadSchema.parse({
    version: '4',
    status: 'firing',
    commonLabels: { env: 'prod', severity: 'critical' },
    commonAnnotations: { description: 'Shared description' },
    alerts: [
      {
        status: 'firing',
        labels: { alertname: 'HighCPU', instance: 'api-1' },
        annotations: { summary: 'CPU above 90%' },
        startsAt: '2026-12-07T10:00:00Z',
        endsAt: '0001-01-01T00:00:00Z',
        generatorURL: 'https://grafana.example.com/alert/1',
        fingerprint: 'abc',
      },
      {
        status: 'resolved',
        labels: { alertname: 'DiskFull', severity: 'info' },
        annotations: {},
        generatorURL: '',
      },
    ],
  });

  it('maps each alert, merging common labels and annotations', () => {
    const [cpu, disk] = mapAlertmanagerPayload(payload);

    expect(cpu).toEqual({
      source: 'alertmanager',
      title: 'CPU above 90%',
      description: 'Shared description',
      severity: AlertSeverity.CRITICAL,
      status: AlertStatus.FIRING,
      fingerprint: 'abc',
      labels: { env: 'prod', severity: 'critical', alertname: 'HighCPU', instance: 'api-1' },
      url: 'https://grafana.example.com/alert/1',
      startsAt: '2026-12-07T10:00:00Z',
      endsAt: undefined,
    });
    expect(disk).toMatchObject({
      title: 'DiskFull',
      severity: AlertSeverity.INFO,
      status: AlertStatus.RESOLVED,
      url: undefined,
    });
  });
});
