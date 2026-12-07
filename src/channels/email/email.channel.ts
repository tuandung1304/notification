import { Injectable, Logger } from '@nestjs/common';

import { ChannelType, type Channel } from '../channel.interface.js';
import type { EmailMessage } from './email.schema.js';

@Injectable()
export class EmailChannel implements Channel<ChannelType.EMAIL> {
  readonly type = ChannelType.EMAIL;
  private readonly logger = new Logger(EmailChannel.name);

  async send(message: EmailMessage) {
    this.logger.log({ message }, 'Email sent (stub)');
  }
}
