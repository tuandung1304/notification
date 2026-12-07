import { Injectable, Logger } from '@nestjs/common';

import { ChannelType, type Channel } from '../channel.interface.js';
import type { TelegramMessage } from './telegram.schema.js';

@Injectable()
export class TelegramChannel implements Channel<ChannelType.TELEGRAM> {
  readonly type = ChannelType.TELEGRAM;
  private readonly logger = new Logger(TelegramChannel.name);

  async send(message: TelegramMessage) {
    this.logger.log({ message }, 'Telegram message sent (stub)');
  }
}
