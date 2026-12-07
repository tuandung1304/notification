import type { SlackMessage } from '../../channels/slack/slack.schema.js';
import type { Alert } from '../schemas/alert.schema.js';
import { alertHeadline, alertLabels } from './alert-text.js';

export function formatSlackAlert(alert: Alert, slackChannel: string): SlackMessage {
  const lines = [`*${alertHeadline(alert)}*`];
  if (alert.description) lines.push(alert.description);
  const labels = alertLabels(alert);
  if (labels) lines.push(`_${labels}_`);
  lines.push(`Source: ${alert.source}${alert.url ? ` · <${alert.url}|Open>` : ''}`);

  return { channel: slackChannel, text: lines.join('\n') };
}
