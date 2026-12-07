import { z } from 'zod';

import { createZodDto } from '../../../common/zod/index.js';

const labelsSchema = z.record(z.string(), z.string()).default({});

/**
 * Alertmanager webhook payload (version 4), also sent by Grafana alerting.
 * https://prometheus.io/docs/alerting/latest/configuration/#webhook_config
 */
export const alertmanagerPayloadSchema = z.object({
  version: z.string().optional(),
  groupKey: z.string().optional(),
  status: z.enum(['firing', 'resolved']),
  receiver: z.string().optional(),
  groupLabels: labelsSchema,
  commonLabels: labelsSchema,
  commonAnnotations: labelsSchema,
  externalURL: z.string().optional(),
  alerts: z
    .array(
      z.object({
        status: z.enum(['firing', 'resolved']),
        labels: labelsSchema,
        annotations: labelsSchema,
        startsAt: z.string().optional(),
        endsAt: z.string().optional(),
        generatorURL: z.string().optional(),
        fingerprint: z.string().optional(),
      }),
    )
    .min(1),
});

export type AlertmanagerPayload = z.infer<typeof alertmanagerPayloadSchema>;
export class AlertmanagerPayloadDto extends createZodDto(alertmanagerPayloadSchema) {}
