import { z } from 'zod';

export const telegramMessageSchema = z.object({
  chatId: z.string().min(1),
  text: z.string().min(1),
  parseMode: z.enum(['MarkdownV2', 'HTML']).optional(),
});

export type TelegramMessage = z.infer<typeof telegramMessageSchema>;
