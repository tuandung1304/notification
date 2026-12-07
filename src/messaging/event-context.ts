import type { IncomingMessage } from 'node:http';

export enum EventSource {
  BULLMQ = 'bullmq',
  SQS = 'sqs',
  HTTP = 'http',
}

export interface EventContext {
  id: string;
  name: string;
  source: EventSource;
}

export function httpEventContext(req: IncomingMessage, name: string): EventContext {
  return { id: req.id as string, name, source: EventSource.HTTP };
}
