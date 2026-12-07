import type { TelegramMessage } from '../../channels/telegram/telegram.schema.js';
import type { Alert } from '../schemas/alert.schema.js';
import { alertHeadline, alertLabels } from './alert-text.js';

/** Plain text, so alert content needs no escaping for Telegram's parse modes. */
export function formatTelegramAlert(alert: Alert, chatId: string): TelegramMessage {
  const lines = [alertHeadline(alert)];
  if (alert.description) lines.push(alert.description);
  const labels = alertLabels(alert);
  if (labels) lines.push(labels);
  lines.push(`Source: ${alert.source}`);
  if (alert.url) lines.push(alert.url);

  return { chatId, text: lines.join('\n') };
}
