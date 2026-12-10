import { z } from 'zod';

import { ChannelMessage, ChannelType } from '../../channels/channels.interface.js';

export type Template<TData, C extends ChannelType> = (
  data: TData,
  locale?: string,
) => ChannelMessage<C>;

type Templates<TData, C extends ChannelType> = { [K in C]: Template<TData, K> };

export function defineNotification<
  const TType extends string,
  TData extends z.ZodObject,
  C extends ChannelType,
>(def: {
  type: TType;
  data: TData;
  templates: Templates<z.infer<TData>, C>;
  defaultChannels: NoInfer<C>[];
  allowChannelOverride?: boolean;
  description?: string;
}) {
  const channels = Object.keys(def.templates) as [C, ...C[]];
  return {
    ...def,
    channels,
    schema: z.object({
      type: z.literal(def.type),
      data: def.data,
      channels: z.array(z.enum(channels)).min(1).optional(),
    }),
  };
}
