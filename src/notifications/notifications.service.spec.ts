import type { ChannelRegistry } from '../channels/channel-registry.js';
import { ChannelType } from '../channels/channel.interface.js';
import { EventSource } from '../messaging/event-context.js';
import { NotificationsService } from './notifications.service.js';

describe('NotificationsService', () => {
  it('renders the template of the event type and sends it to each channel', async () => {
    const send = vi.fn();
    const channels = { send } as unknown as ChannelRegistry;
    const service = new NotificationsService(channels);

    await service.handle(
      {
        type: 'user.welcome',
        recipient: { userId: 'u1', email: 'jane@example.com' },
        data: { name: 'Jane' },
      },
      { id: '1', name: 'test', source: EventSource.HTTP },
    );

    expect(send).toHaveBeenCalledExactlyOnceWith(ChannelType.EMAIL, {
      to: 'jane@example.com',
      subject: 'Welcome!',
      text: 'Hi Jane, welcome aboard.',
    });
  });
});
