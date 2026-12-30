import { z } from 'zod';

export const emailMessageSchema = z.object({
  to: z.email(),
  subject: z.string().min(1),
  text: z.string().min(1),
  html: z.string().optional(),
});

export type EmailMessage = z.infer<typeof emailMessageSchema>;
