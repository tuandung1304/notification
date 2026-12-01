import { Module } from '@nestjs/common';

import { EmailChannel } from './channels/email.channel.js';
import {
  NOTIFICATION_CHANNELS,
  NotificationChannel,
} from './channels/notification-channel.interface.js';
import { BullMQConsumer } from './consumers/bullmq.consumer.js';
import { NotificationController } from './notification.controller.js';
import { NotificationService } from './notification.service.js';

@Module({
  providers: [
    EmailChannel,
    {
      provide: NOTIFICATION_CHANNELS,
      useFactory: (...channels: NotificationChannel[]) => channels,
      inject: [EmailChannel],
    },
    NotificationService,
    BullMQConsumer,
  ],
  controllers: [NotificationController],
})
export class NotificationModule {}
