import { z } from 'zod';

export enum AlertSeverity {
  CRITICAL = 'critical',
  WARNING = 'warning',
  INFO = 'info',
}

export enum AlertStatus {
  FIRING = 'firing',
  RESOLVED = 'resolved',
}

/** The normalized alert every source is mapped into. */
export const alertSchema = z.object({
  /** Where the alert came from, e.g. `alertmanager`, `aws-health`, `job:sync-bookings`. */
  source: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  severity: z.enum(AlertSeverity).default(AlertSeverity.WARNING),
  status: z.enum(AlertStatus).default(AlertStatus.FIRING),
  fingerprint: z.string().min(1).optional(),
  labels: z.record(z.string(), z.string()).default({}),
  url: z.url().optional(),
  startsAt: z.iso.datetime({ offset: true }).optional(),
  endsAt: z.iso.datetime({ offset: true }).optional(),
});

export type Alert = z.infer<typeof alertSchema>;
