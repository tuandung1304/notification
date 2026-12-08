import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Job, Worker } from 'bullmq';
import type { Redis } from 'ioredis';

import { Env } from '../../config/env.schema.js';
import { REDIS_CLIENT } from '../../redis/redis.module.js';
import { NotificationsService } from '../notifications.service.js';

@Injectable()
export class BullMQConsumer implements OnApplicationBootstrap, OnApplicationShutdown {
  protected readonly logger = new Logger(this.constructor.name);
  private worker?: Worker;
  private connection?: Redis;

  constructor(
    private readonly notifications: NotificationsService,
    private readonly config: ConfigService<Env, true>,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  onApplicationBootstrap() {}

  onApplicationShutdown() {}

  private readonly process = async (job: Job): Promise<void> => {};

  protected handle() {
    return this.notifications.handle();
  }
}
