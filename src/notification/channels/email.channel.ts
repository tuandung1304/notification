import { Injectable, Logger } from '@nestjs/common';

import { ChannelType, NotificationMessage } from '../notification.schema.js';
import { NotificationChannel } from './notification-channel.interface.js';

@Injectable()
export class EmailChannel implements NotificationChannel {
  readonly type = ChannelType.EMAIL;
  private readonly logger = new Logger(EmailChannel.name);

  async send(message: NotificationMessage) {
    this.logger.log(message);
  }
}
