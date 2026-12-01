import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Job, Worker } from 'bullmq';
import { Redis } from 'ioredis';

import type { Env } from '../../config/env.schema.js';
import { REDIS_CLIENT } from '../../redis/redis.module.js';
import { notificationPayloadSchema } from '../notification.schema.js';
import { NotificationService } from '../notification.service.js';

@Injectable()
export class BullMQConsumer implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(BullMQConsumer.name);
  private worker?: Worker;
  private connection?: Redis;

  constructor(
    private readonly notificationService: NotificationService,
    private readonly config: ConfigService<Env, true>,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  onApplicationBootstrap() {
    this.connection = this.redis.duplicate({ maxRetriesPerRequest: null });

    const queueName = this.config.get('BULLMQ_QUEUE_NAME');
    this.worker = new Worker(queueName, this.process, {
      connection: this.connection,
      prefix: this.config.get('BULLMQ_PREFIX'),
      concurrency: this.config.get('BULLMQ_CONCURRENCY'),
    });

    this.worker.on('ready', () => this.logger.log({ queueName }, 'BullMQ worker ready'));
    this.worker.on('error', (err) => this.logger.error({ err }, 'BullMQ worker error'));
    this.worker.on('failed', (job, err) =>
      this.logger.error(
        { jobId: job?.id, jobName: job?.name, attemptsMade: job?.attemptsMade, err },
        'Job failed',
      ),
    );
  }

  async onApplicationShutdown() {
    await this.worker?.close();
    await this.connection?.quit().catch(() => this.connection?.disconnect());
  }

  private readonly process = async (job: Job): Promise<void> => {
    const result = notificationPayloadSchema.safeParse(job.data);
    if (!result.success) {
      this.logger.warn(
        { jobId: job.id, jobName: job.name, issues: result.error.issues },
        'Invalid notification event',
      );
      return;
    }
    await this.notificationService.handle(result.data);
  };
}
