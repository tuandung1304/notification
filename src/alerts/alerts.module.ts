import { Module } from '@nestjs/common';

import { ChannelsModule } from '../channels/channels.module.js';
import { AlertsService } from './alerts.service.js';
import { AlertmanagerController } from './inbound/alertmanager.controller.js';
import { AlertsBullMQConsumer } from './inbound/alerts.bullmq.consumer.js';
import { AlertRouter } from './routing/alert-router.js';

@Module({
  imports: [ChannelsModule],
  providers: [AlertsService, AlertRouter, AlertsBullMQConsumer],
  controllers: [AlertmanagerController],
})
export class AlertsModule {}
