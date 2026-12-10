import { z } from 'zod';

import { ChannelType } from '../../../channels/channels.interface.js';
import { defineNotification } from '../define-notification.js';
import { userWelcomeEmail } from './user-welcome.template.js';

export const userWelcomeData = z.object({
  email: z.email(),
  name: z.string().min(1),
});
export type UserWelcomeData = z.infer<typeof userWelcomeData>;

export const userWelcome = defineNotification({
  type: 'user-welcome',
  data: userWelcomeData,
  defaultChannels: [ChannelType.EMAIL],
  templates: {
    [ChannelType.EMAIL]: userWelcomeEmail,
  },
});
