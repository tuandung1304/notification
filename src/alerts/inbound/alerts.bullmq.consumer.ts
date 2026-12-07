import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

import type { Env } from '../../config/env.schema.js';
import { BaseBullMQConsumer } from '../../messaging/bullmq/base-bullmq.consumer.js';
import type { EventContext } from '../../messaging/event-context.js';
import { REDIS_CLIENT } from '../../redis/redis.module.js';
import { AlertsService } from '../alerts.service.js';
import { alertSchema, type Alert } from '../schemas/alert.schema.js';

@Injectable()
export class AlertsBullMQConsumer extends BaseBullMQConsumer<typeof alertSchema> {
  protected readonly schema = alertSchema;

  constructor(
    private readonly alerts: AlertsService,
    config: ConfigService<Env, true>,
    @Inject(REDIS_CLIENT) redis: Redis,
  ) {
    super(redis, {
      queueName: config.get('BULLMQ_ALERTS_QUEUE'),
      prefix: config.get('BULLMQ_PREFIX'),
      concurrency: config.get('BULLMQ_ALERTS_CONCURRENCY'),
    });
  }

  protected handle(alert: Alert, context: EventContext) {
    return this.alerts.handle([alert], context);
  }
}
