import { Injectable, Logger } from '@nestjs/common';

import { ChannelType, type Channel } from '../channel.interface.js';
import type { SlackMessage } from './slack.schema.js';

@Injectable()
export class SlackChannel implements Channel<ChannelType.SLACK> {
  readonly type = ChannelType.SLACK;
  private readonly logger = new Logger(SlackChannel.name);

  async send(message: SlackMessage) {
    this.logger.log({ message }, 'Slack message sent (stub)');
  }
}
