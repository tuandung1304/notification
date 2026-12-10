import { z } from 'zod';

import { ChannelType } from '../../channels/channels.interface.js';

export const recipientSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('user'), userId: z.string().min(1) }),
  z.object({ kind: z.literal('team'), teamId: z.string().min(1) }),
]);

export const envelopeSchema = z.object({
  type: z.string().min(1),
  source: z.string().min(1),
  recipients: z.array(recipientSchema).min(1).max(100),
  data: z.unknown(),
  channels: z.array(z.enum(ChannelType)).min(1).optional(),
  locale: z.string().optional(),
});

export type Recipient = z.infer<typeof recipientSchema>;
export type ParsedEnvelope = z.infer<typeof envelopeSchema>;
