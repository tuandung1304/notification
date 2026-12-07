import { Injectable, Logger } from '@nestjs/common';

import { ChannelRegistry } from '../channels/channel-registry.js';
import { ChannelType } from '../channels/channel.interface.js';
import type { EventContext } from '../messaging/event-context.js';
import { formatSlackAlert } from './formatters/slack.formatter.js';
import { formatTelegramAlert } from './formatters/telegram.formatter.js';
import { AlertRouter, type AlertRoute } from './routing/alert-router.js';
import type { Alert } from './schemas/alert.schema.js';

@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);

  constructor(
    private readonly router: AlertRouter,
    private readonly channels: ChannelRegistry,
  ) {}

  async handle(alerts: Alert[], context: EventContext): Promise<void> {
    // TODO: dedupe/group by fingerprint and throttle before sending.
    await Promise.all(alerts.map((alert) => this.dispatch(alert, context)));
  }

  private async dispatch(alert: Alert, context: EventContext): Promise<void> {
    const routes = this.router.route(alert);
    if (routes.length === 0) {
      this.logger.warn({ alert, context }, 'No destination configured for alert, dropping it');
      return;
    }

    this.logger.log(
      { title: alert.title, severity: alert.severity, status: alert.status, context },
      'Dispatching alert',
    );
    await Promise.all(routes.map((route) => this.send(alert, route)));
  }

  private send(alert: Alert, route: AlertRoute): Promise<void> {
    switch (route.channel) {
      case ChannelType.SLACK:
        return this.channels.send(route.channel, formatSlackAlert(alert, route.slackChannel));
      case ChannelType.TELEGRAM:
        return this.channels.send(route.channel, formatTelegramAlert(alert, route.chatId));
    }
  }
}
