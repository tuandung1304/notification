import { Module } from '@nestjs/common';

import { CHANNELS, Channel } from './channels.interface.js';
import { ChannelsRegistry } from './channels.registry.js';
import { EmailChannel } from './email/email.channel.js';
import { TelegramChannel } from './telegram/telegram.channel.js';

const ENABLED_CHANNELS = [EmailChannel, TelegramChannel];

@Module({
  providers: [
    ...ENABLED_CHANNELS,
    {
      provide: CHANNELS,
      useFactory: (...channels: Channel[]) => channels,
      inject: ENABLED_CHANNELS,
    },
    ChannelsRegistry,
  ],
  exports: [ChannelsRegistry],
})
export class ChannelsModule {}
