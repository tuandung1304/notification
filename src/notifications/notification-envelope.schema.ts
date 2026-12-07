import { z } from 'zod';

export const notificationEnvelope = z.object({
  eventId: z.string().min(1).optional(),
  correlationId: z.string().min(1).optional(),
});
