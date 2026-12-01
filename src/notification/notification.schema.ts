import z from 'zod';

import { createZodDto } from '../common/zod/create-zod-dto.js';

export enum ChannelType {
  TELEGRAM = 'telegram',
  EMAIL = 'email',
  SMS = 'sms',
}

const emailMessage = z.object({
  channel: z.literal(ChannelType.EMAIL),
  to: z.email(),
  subject: z.string().min(1),
  text: z.string().min(1),
  html: z.string().optional(),
});

const notificationMessageSchema = z.discriminatedUnion('channel', [emailMessage]);

export const notificationPayloadSchema = z.object({
  userId: z.string().optional(),
  correlationId: z.string().optional(),
  message: notificationMessageSchema,
});

export type NotificationMessage = z.infer<typeof notificationMessageSchema>;
export type NotificationPayload = z.infer<typeof notificationPayloadSchema>;
export class NotificationPayloadDto extends createZodDto(notificationPayloadSchema) {}
