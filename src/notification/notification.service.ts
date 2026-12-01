import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  NOTIFICATION_CHANNELS,
  NotificationChannel,
} from './channels/notification-channel.interface.js';
import { ChannelType, NotificationPayload } from './notification.schema.js';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private readonly channels: Map<ChannelType, NotificationChannel>;

  constructor(@Inject(NOTIFICATION_CHANNELS) channels: NotificationChannel[]) {
    this.channels = new Map(channels.map((c) => [c.type, c]));
  }

  async handle({ message }: NotificationPayload) {
    const channel = this.channels.get(message.channel);
    if (!channel) {
      throw new Error(`Channel "${message.channel}" is not enabled`);
    }
    await channel.send(message);
  }
}
