import { ChannelType } from '../../../channels/channels.interface.js';
import { Template } from '../define-notification.js';
import { localize } from '../localize.js';
import { UserWelcomeData } from './user-welcome.js';

const emailMessages = {
  en: {
    subject: 'Welcome!',
    text: (name: string) => `Welcome ${name}`,
  },
  vi: {
    subject: 'Chào mừng!',
    text: (name: string) => `Chào mừng ${name}`,
  },
};

export const userWelcomeEmail: Template<UserWelcomeData, ChannelType.EMAIL> = (
  { email, name },
  locale,
) => {
  const m = localize(emailMessages, locale);
  return { to: email, subject: m.subject, text: m.text(name) };
};
