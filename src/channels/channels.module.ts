import { Module } from '@nestjs/common';

import { ChannelRegistry } from './channel-registry.js';
import { CHANNELS, type Channel } from './channel.interface.js';
import { EmailChannel } from './email/email.channel.js';
import { SlackChannel } from './slack/slack.channel.js';
import { TelegramChannel } from './telegram/telegram.channel.js';

const ENABLED_CHANNELS = [EmailChannel, SlackChannel, TelegramChannel];

@Module({
  providers: [
    ...ENABLED_CHANNELS,
    {
      provide: CHANNELS,
      useFactory: (...channels: Channel[]) => channels,
      inject: ENABLED_CHANNELS,
    },
    ChannelRegistry,
  ],
  exports: [ChannelRegistry],
})
export class ChannelsModule {}
