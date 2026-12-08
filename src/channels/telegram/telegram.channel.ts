import { Injectable, Logger } from '@nestjs/common';

import { Channel, ChannelType } from '../channels.interface.js';
import { TelegramMessage } from './telegram.schema.js';

@Injectable()
export class TelegramChannel implements Channel<ChannelType.TELEGRAM> {
  readonly type = ChannelType.TELEGRAM;
  private readonly logger = new Logger(TelegramChannel.name);

  async send(message: TelegramMessage): Promise<void> {
    // TODO: send through the Telegram Bot API.
    this.logger.log({ chatId: message.chatId }, 'Telegram message sent (stub)');
  }
}
