import type { ConfigService } from '@nestjs/config';

import { ChannelType } from '../../channels/channel.interface.js';
import type { Env } from '../../config/env.schema.js';
import { alertSchema, AlertSeverity } from '../schemas/alert.schema.js';
import { AlertRouter } from './alert-router.js';

function router(env: Partial<Env>) {
  const config = { get: (key: keyof Env) => env[key] } as ConfigService<Env, true>;
  return new AlertRouter(config);
}

const alert = (severity: AlertSeverity) =>
  alertSchema.parse({ source: 'test', title: 't', severity });

describe('AlertRouter', () => {
  const configured = router({ ALERTS_SLACK_CHANNEL: '#alerts', ALERTS_TELEGRAM_CHAT_ID: '-100' });

  it('sends non-critical alerts to Slack only', () => {
    expect(configured.route(alert(AlertSeverity.WARNING))).toEqual([
      { channel: ChannelType.SLACK, slackChannel: '#alerts' },
    ]);
  });

  it('also sends critical alerts to Telegram', () => {
    expect(configured.route(alert(AlertSeverity.CRITICAL))).toEqual([
      { channel: ChannelType.SLACK, slackChannel: '#alerts' },
      { channel: ChannelType.TELEGRAM, chatId: '-100' },
    ]);
  });

  it('skips destinations that are not configured', () => {
    expect(router({}).route(alert(AlertSeverity.CRITICAL))).toEqual([]);
  });
});
