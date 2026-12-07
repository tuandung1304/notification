import type { EmailMessage } from './email/email.schema.js';
import type { SlackMessage } from './slack/slack.schema.js';
import type { TelegramMessage } from './telegram/telegram.schema.js';

export enum ChannelType {
  EMAIL = 'email',
  SLACK = 'slack',
  TELEGRAM = 'telegram',
}

export interface ChannelMessageMap {
  [ChannelType.EMAIL]: EmailMessage;
  [ChannelType.SLACK]: SlackMessage;
  [ChannelType.TELEGRAM]: TelegramMessage;
}

export type ChannelMessage<T extends ChannelType = ChannelType> = ChannelMessageMap[T];

export interface Channel<T extends ChannelType = ChannelType> {
  readonly type: T;
  send(message: ChannelMessage<T>): Promise<void>;
}

export const CHANNELS = Symbol('CHANNELS');
