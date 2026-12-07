import { z } from 'zod';

import { notificationEnvelope } from '../../notification-envelope.schema.js';

export const userWelcomeEventSchema = notificationEnvelope.extend({
  type: z.literal('user.welcome'),
  recipient: z.object({
    userId: z.string().min(1),
    email: z.email(),
  }),
  data: z.object({
    name: z.string().min(1),
  }),
});

export type UserWelcomeEvent = z.infer<typeof userWelcomeEventSchema>;
