import type { ChannelMessage, ChannelType } from '../channels/channel.interface.js';

export type NotificationTemplate<E> = {
  [C in ChannelType]?: (event: E) => ChannelMessage<C>;
};
