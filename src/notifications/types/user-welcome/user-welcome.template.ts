import type { NotificationTemplate } from '../../notification-template.js';
import type { UserWelcomeEvent } from './user-welcome.schema.js';

export const userWelcomeTemplate: NotificationTemplate<UserWelcomeEvent> = {
  email: ({ recipient, data }) => ({
    to: recipient.email,
    subject: 'Welcome!',
    text: `Hi ${data.name}, welcome aboard.`,
  }),
};
