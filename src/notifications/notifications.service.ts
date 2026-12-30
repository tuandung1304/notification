import { Injectable, Logger } from '@nestjs/common';

import { ChannelsRegistry } from '../channels/channels.registry.js';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly channels: ChannelsRegistry) {}

  async handle(): Promise<void> {}
}
