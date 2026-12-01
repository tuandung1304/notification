enum EventSource {
  BULLMQ = 'bullmq',
  SQS = 'sqs',
  HTTP = 'http',
}

export interface EventContext {
  id: string;
  name: string;
  source: EventSource;
}
