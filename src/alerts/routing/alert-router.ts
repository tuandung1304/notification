import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ChannelType } from '../../channels/channel.interface.js';
import type { Env } from '../../config/env.schema.js';
import { AlertSeverity, type Alert } from '../schemas/alert.schema.js';

export type AlertRoute =
  | { channel: ChannelType.SLACK; slackChannel: string }
  | { channel: ChannelType.TELEGRAM; chatId: string };

/**
 * Decides where an alert goes. Every alert goes to Slack, and critical ones
 * also go to Telegram. Destinations come from env vars; an unset one is skipped.
 */
@Injectable()
export class AlertRouter {
  private readonly slackChannel?: string;
  private readonly telegramChatId?: string;

  constructor(config: ConfigService<Env, true>) {
    this.slackChannel = config.get('ALERTS_SLACK_CHANNEL');
    this.telegramChatId = config.get('ALERTS_TELEGRAM_CHAT_ID');
  }

  route(alert: Alert): AlertRoute[] {
    const routes: AlertRoute[] = [];
    if (this.slackChannel) {
      routes.push({ channel: ChannelType.SLACK, slackChannel: this.slackChannel });
    }
    if (this.telegramChatId && alert.severity === AlertSeverity.CRITICAL) {
      routes.push({ channel: ChannelType.TELEGRAM, chatId: this.telegramChatId });
    }
    return routes;
  }
}
