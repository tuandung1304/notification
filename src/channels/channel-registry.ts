import { Inject, Injectable } from '@nestjs/common';

import {
  CHANNELS,
  type Channel,
  type ChannelMessage,
  type ChannelType,
} from './channel.interface.js';

@Injectable()
export class ChannelRegistry {
  private readonly channels: Map<ChannelType, Channel> = new Map();

  constructor(@Inject(CHANNELS) channels: Channel[]) {
    this.channels = new Map(channels.map((c) => [c.type, c]));
  }

  has(type: ChannelType): boolean {
    return this.channels.has(type);
  }

  async send<T extends ChannelType>(type: T, message: ChannelMessage<T>): Promise<void> {
    const channel = this.channels.get(type);
    if (!channel) {
      throw new Error(`Channel "${type}" is not enabled`);
    }
    await channel.send(message);
  }
}
