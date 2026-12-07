import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

import type { Env } from '../../config/env.schema.js';
import { BaseBullMQConsumer } from '../../messaging/bullmq/base-bullmq.consumer.js';
import type { EventContext } from '../../messaging/event-context.js';
import { REDIS_CLIENT } from '../../redis/redis.module.js';
import { NotificationsService } from '../notifications.service.js';
import { notificationEventSchema, type NotificationEvent } from '../types/index.js';

@Injectable()
export class NotificationsBullMQConsumer extends BaseBullMQConsumer<
  typeof notificationEventSchema
> {
  protected readonly schema = notificationEventSchema;

  constructor(
    private readonly notifications: NotificationsService,
    config: ConfigService<Env, true>,
    @Inject(REDIS_CLIENT) redis: Redis,
  ) {
    super(redis, {
      queueName: config.get('BULLMQ_NOTIFICATIONS_QUEUE'),
      prefix: config.get('BULLMQ_PREFIX'),
      concurrency: config.get('BULLMQ_NOTIFICATIONS_CONCURRENCY'),
    });
  }

  protected handle(event: NotificationEvent, context: EventContext) {
    return this.notifications.handle(event, context);
  }
}
