import { ChannelRegistry } from './channel-registry.js';
import { ChannelType, type Channel } from './channel.interface.js';

describe('ChannelRegistry', () => {
  const send = vi.fn();
  const email: Channel<ChannelType.EMAIL> = { type: ChannelType.EMAIL, send };
  const registry = new ChannelRegistry([email as Channel]);
  const message = { to: 'a@example.com', subject: 'Hi', text: 'Hello' };

  it('sends through the channel of the given type', async () => {
    await registry.send(ChannelType.EMAIL, message);
    expect(send).toHaveBeenCalledWith(message);
  });

  it('throws for a channel that is not registered', async () => {
    await expect(registry.send(ChannelType.SLACK, { channel: '#x', text: 'x' })).rejects.toThrow(
      'Channel "slack" is not enabled',
    );
  });
});
