import { Injectable, Logger } from '@nestjs/common';

import { Channel, ChannelType } from '../channels.interface.js';
import { EmailMessage } from './email.schema.js';

@Injectable()
export class EmailChannel implements Channel<ChannelType.EMAIL> {
  readonly type = ChannelType.EMAIL;
  private readonly logger = new Logger(EmailChannel.name);

  async send(message: EmailMessage): Promise<void> {
    // TODO: send through a provider (SMTP / SES).
    this.logger.log({ to: message.to, subject: message.subject }, 'Email sent (stub)');
  }
}
