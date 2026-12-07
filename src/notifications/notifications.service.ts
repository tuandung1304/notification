import { Injectable, Logger } from '@nestjs/common';

import { ChannelRegistry } from '../channels/channel-registry.js';
import type { ChannelMessage, ChannelType } from '../channels/channel.interface.js';
import type { EventContext } from '../messaging/event-context.js';
import type { NotificationTemplate } from './notification-template.js';
import { notificationTemplates, type NotificationEvent } from './types/index.js';

type Render = (event: NotificationEvent) => ChannelMessage;

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly channels: ChannelRegistry) {}

  async handle(event: NotificationEvent, context: EventContext): Promise<void> {
    const template = notificationTemplates[event.type] as NotificationTemplate<NotificationEvent>;
    const renderers = Object.entries(template) as [ChannelType, Render][];

    this.logger.log(
      { type: event.type, eventId: event.eventId, context, channels: renderers.map(([c]) => c) },
      'Dispatching notification',
    );

    await Promise.all(
      renderers.map(([channel, render]) => this.channels.send(channel, render(event))),
    );
  }
}
