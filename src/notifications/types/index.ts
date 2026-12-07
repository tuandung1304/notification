import { z } from 'zod';

import { createZodDto } from '../../common/zod/index.js';
import type { NotificationTemplate } from '../notification-template.js';
import { userWelcomeEventSchema } from './user-welcome/user-welcome.schema.js';
import { userWelcomeTemplate } from './user-welcome/user-welcome.template.js';

export const notificationEventSchema = z.discriminatedUnion('type', [userWelcomeEventSchema]);

export type NotificationEvent = z.infer<typeof notificationEventSchema>;
export type NotificationType = NotificationEvent['type'];
export type NotificationEventOf<T extends NotificationType> = Extract<
  NotificationEvent,
  { type: T }
>;

export class NotificationEventDto extends createZodDto(notificationEventSchema) {}

export const notificationTemplates: {
  [T in NotificationType]: NotificationTemplate<NotificationEventOf<T>>;
} = {
  'user.welcome': userWelcomeTemplate,
};
