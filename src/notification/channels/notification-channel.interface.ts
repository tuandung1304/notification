import { ChannelType, NotificationMessage } from '../notification.schema.js';

export const NOTIFICATION_CHANNELS = Symbol('NOTIFICATION_CHANNELS');

export interface NotificationChannel {
  readonly type: ChannelType;
  send: (message: NotificationMessage) => Promise<void>;
}
