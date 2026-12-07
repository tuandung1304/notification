import { Module } from '@nestjs/common';

import { ChannelsModule } from '../channels/channels.module.js';
import { NotificationsBullMQConsumer } from './inbound/notifications.bullmq.consumer.js';
import { NotificationsController } from './inbound/notifications.controller.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  imports: [ChannelsModule],
  providers: [NotificationsService, NotificationsBullMQConsumer],
  controllers: [NotificationsController],
})
export class NotificationsModule {}
