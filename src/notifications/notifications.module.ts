import { Module } from '@nestjs/common';

import { ChannelsModule } from '../channels/channels.module.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  imports: [ChannelsModule],
  providers: [NotificationsService],
})
export class NotificationsModule {}
