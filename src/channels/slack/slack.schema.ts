import { z } from 'zod';

export const slackMessageSchema = z.object({
  // Channel id or name, e.g. `#alerts`
  channel: z.string().min(1),
  text: z.string().min(1),
  blocks: z.array(z.record(z.string(), z.unknown())).optional(),
});

export type SlackMessage = z.infer<typeof slackMessageSchema>;
