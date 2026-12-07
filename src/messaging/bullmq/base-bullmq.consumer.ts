import { Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { Job, UnrecoverableError, Worker } from 'bullmq';
import type { Redis } from 'ioredis';
import { z } from 'zod';

import { EventSource, type EventContext } from '../event-context.js';

export interface BullMQConsumerOptions {
  queueName: string;
  prefix: string;
  concurrency: number;
}

export abstract class BaseBullMQConsumer<TSchema extends z.ZodType>
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  protected readonly logger = new Logger(this.constructor.name);
  protected abstract readonly schema: TSchema;
  private worker?: Worker;
  private connection?: Redis;

  constructor(
    private readonly redis: Redis,
    private readonly options: BullMQConsumerOptions,
  ) {}

  protected abstract handle(data: z.output<TSchema>, context: EventContext): Promise<void>;

  onApplicationBootstrap() {
    const { queueName, prefix, concurrency } = this.options;
    this.connection = this.redis.duplicate({ maxRetriesPerRequest: null });

    this.worker = new Worker(queueName, this.process, {
      connection: this.connection,
      prefix,
      concurrency,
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
    const result = this.schema.safeParse(job.data);
    if (!result.success) {
      throw new UnrecoverableError(`Invalid job data: ${z.prettifyError(result.error)}`);
    }
    await this.handle(result.data, {
      id: job.id ?? '',
      name: job.name,
      source: EventSource.BULLMQ,
    });
  };
}
