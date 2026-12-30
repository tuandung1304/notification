import { EmailMessage } from './email/email.schema.js';
import { TelegramMessage } from './telegram/telegram.schema.js';

export enum ChannelType {
  EMAIL = 'email',
  TELEGRAM = 'telegram',
}

export interface ChannelMessageMap {
  [ChannelType.EMAIL]: EmailMessage;
  [ChannelType.TELEGRAM]: TelegramMessage;
}

export type ChannelMessage<T extends ChannelType = ChannelType> = ChannelMessageMap[T];

export interface Channel<T extends ChannelType = ChannelType> {
  readonly type: T;
  send(message: ChannelMessage<T>): Promise<void>;
}

export const CHANNELS = Symbol('CHANNELS');
