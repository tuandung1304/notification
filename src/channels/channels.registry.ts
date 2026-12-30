import { Inject, Injectable } from '@nestjs/common';

import { Channel, ChannelMessage, CHANNELS, ChannelType } from './channels.interface.js';

@Injectable()
export class ChannelsRegistry {
  private readonly channels: Map<ChannelType, Channel>;

  constructor(@Inject(CHANNELS) channels: Channel[]) {
    this.channels = new Map(channels.map((c) => [c.type, c]));
  }

  has(type: ChannelType): boolean {
    return this.channels.has(type);
  }

  async send<T extends ChannelType>(type: T, message: ChannelMessage<T>) {
    const channel = this.channels.get(type);
    if (!channel) {
      throw new Error(`Channel ${type} is not enabled!`);
    }
    await channel.send(message);
  }
}
