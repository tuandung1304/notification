import z from 'zod';

import { Recipient } from './contracts/envelope-schema.js';
import { userWelcome } from './definitions/user-welcome/user-welcome.js';

export const notifications = { [userWelcome.type]: userWelcome } as const;

export type NotificationType = keyof typeof notifications;
export type NotificationRequest<T extends NotificationType> = {
  type: T;
  source: string;
  recipients: Recipient[];
  locale?: string;
} & Omit<z.input<(typeof notifications)[T]['schema']>, 'type'>;

export const createNotification = <T extends NotificationType>(req: NotificationRequest<T>) => req;
