# notification-service

Shared notification service for the team. It covers two use cases behind one pipeline:

- **User notifications**: email, SMS, in-app notifications (a `notifications` table) and web/mobile push, sent to users and admins.
- **System alerts**: system status and incident reports for developers on Slack and Telegram, from sources such as Grafana/Prometheus Alertmanager, background jobs, AWS Health events and Amazon Q.

Events come in through BullMQ, SQS or HTTP from other services. New sources and channels are added without changing the core.

## Scope

| Inputs                      | Status         | Outputs (channels) | Status              |
| --------------------------- | -------------- | ------------------ | ------------------- |
| BullMQ worker (per domain)  | ✅ Implemented | Email              | 🧪 Stub (logs only) |
| HTTP API                    | ✅ Implemented | Slack, Telegram    | 🧪 Stub (logs only) |
| Alertmanager / Grafana hook | ✅ Implemented | SMS                | 🚧 Planned          |
| AWS SQS (AWS Health, ...)   | 🚧 Planned     | In-app (DB inbox)  | 🚧 Planned          |
|                             |                | Web / mobile push  | 🚧 Planned          |

## Architecture

```
                  notifications/                                         channels/
 BullMQ ─┐        inbound ─► event schema ─► template (per type) ─┐     ┌─► Email / SMS
 HTTP ───┤                                                         ├──►  │   In-app / Push
         │        alerts/                                          │     └─► Slack / Telegram
 Alertmanager ─┐  inbound ─► mapper ─► Alert ─► router ─► formatter┘     ChannelRegistry
 BullMQ ───────┘  (per source)   (normalized)
```

The service has two domains that share the outbound channels:

- **notifications**: producers send a domain event (`{ type, recipient, data }`), not a ready message. Each `type` has its own zod schema and a template that decides which channels it goes to and renders each channel's message.
- **alerts**: each source (Alertmanager, background jobs, later AWS Health) is mapped into one normalized `Alert`. The router picks destinations (every alert to Slack, critical ones to Telegram too) and formatters render the message for each channel.

Each domain has its own BullMQ queue, so a burst of emails never delays an alert.

Design principles:

- **Dependency direction**: `notifications` and `alerts` depend on `channels`, never the other way. A channel only delivers a message of its own type (`EmailMessage`, `SlackMessage`, ...).
- **Open/closed**: a new notification type, alert source or channel is a new file plus one registration line.
- **Adapters on both sides**: inbound adapters turn each source into a domain payload, and channel adapters wrap each provider behind the `Channel` interface.
- **Dependency injection**: everything is a Nest provider, injected by token (`REDIS_CLIENT`, `CHANNELS`).

## Project structure

```
src/
  channels/                  # outbound adapters, shared by both domains
    channel.interface.ts     # Channel<T>, ChannelMessageMap
    channel-registry.ts      # send(type, message)
    email/ slack/ telegram/  # <name>.channel.ts + <name>.schema.ts
  notifications/
    inbound/                 # HTTP controller, BullMQ consumer
    types/
      <type>/                # one folder per notification type
        <type>.schema.ts     # event contract with producers (channel-agnostic)
        <type>.template.ts   # channels it goes to + render per channel
      index.ts               # event union schema + template registry
    notification-envelope.schema.ts   # fields shared by every type
    notification-template.ts
    notifications.service.ts
  alerts/
    inbound/                 # Alertmanager webhook, BullMQ consumer
    schemas/                 # normalized Alert + raw source payloads (sources/)
    mappers/                 # source payload -> Alert
    routing/                 # Alert -> destinations
    formatters/              # Alert -> Slack / Telegram message
    alerts.service.ts
  messaging/                 # inbound infrastructure: BaseBullMQConsumer, EventContext
  config/ redis/ health/ logger/ common/
```

## Extending

**Add a notification type**

1. Create `notifications/types/<type>/<type>.schema.ts`: extend `notificationEnvelope` with `type: z.literal('<type>')`, `recipient` and `data`. The schema is the contract with producers, so it says nothing about channels.
2. Create `<type>.template.ts` next to it: one render function per channel the type goes to. When it grows, split it into `templates/email.ts`, `templates/slack.ts`, ... in the same folder.
3. Register both in `notifications/types/index.ts`. The compiler fails until every type has a template.

**Add an alert source**

1. Add the raw payload schema in `alerts/schemas/sources/` and a mapper to `Alert[]` in `alerts/mappers/`.
2. Add an inbound adapter in `alerts/inbound/` that validates the payload, maps it and calls `AlertsService.handle()`. Sources that can send the normalized `Alert` directly can use the `alerts` queue instead.

**Add a channel**

1. Create `channels/<name>/<name>.schema.ts` (the message it accepts) and `<name>.channel.ts` implementing `Channel`.
2. Add the type to `ChannelType` and its message to `ChannelMessageMap`.
3. Register it in `ChannelsModule`: `providers` and the `inject` list of the `CHANNELS` factory.

**Add a BullMQ consumer**

Extend `BaseBullMQConsumer` with a `schema` and a `handle()` method. Invalid job data fails the job without retries (`UnrecoverableError`).

## Getting started

Requires Node 24+ and Redis.

```bash
yarn install
cp .env.example .env
docker run -d -p 6379:6379 redis
yarn dev
```

Send a notification over HTTP (or add a job with the same data to the `BULLMQ_NOTIFICATIONS_QUEUE` queue):

```bash
curl -X POST localhost:3000/notifications \
  -H 'content-type: application/json' \
  -d '{"type":"user.welcome","recipient":{"userId":"u1","email":"user@example.com"},"data":{"name":"Jane"}}'
```

Send an alert: point an Alertmanager or Grafana webhook at `POST /alerts/alertmanager`, or add a job with a normalized `Alert` (`{ source, title, severity, ... }`) to the `BULLMQ_ALERTS_QUEUE` queue.

## Configuration

Env vars are validated at startup in `src/config/env.schema.ts`. See `.env.example`.

| Variable                           | Default                  | Description                       |
| ---------------------------------- | ------------------------ | --------------------------------- |
| `PORT`                             | `3000`                   | HTTP port                         |
| `SERVICE_NAME`                     | `notification-service`   | Log field, Redis client name      |
| `LOG_LEVEL`                        | `info`                   | pino log level                    |
| `REDIS_URL`                        | `redis://localhost:6379` | Redis for BullMQ                  |
| `BULLMQ_PREFIX`                    | `bull`                   | BullMQ key prefix                 |
| `BULLMQ_NOTIFICATIONS_QUEUE`       | `notifications`          | Notifications queue               |
| `BULLMQ_NOTIFICATIONS_CONCURRENCY` | `5`                      | Notification jobs in parallel     |
| `BULLMQ_ALERTS_QUEUE`              | `alerts`                 | Alerts queue                      |
| `BULLMQ_ALERTS_CONCURRENCY`        | `5`                      | Alert jobs in parallel            |
| `ALERTS_SLACK_CHANNEL`             | (unset)                  | Slack channel for all alerts      |
| `ALERTS_TELEGRAM_CHAT_ID`          | (unset)                  | Telegram chat for critical alerts |

## Scripts

| Command                          | Description                      |
| -------------------------------- | -------------------------------- |
| `yarn dev`                       | Start in watch mode              |
| `yarn build` / `yarn start:prod` | Build to `dist/` and run it      |
| `yarn test` / `yarn test:e2e`    | Unit tests / e2e tests (`test/`) |
| `yarn lint` / `yarn fmt`         | oxlint / oxfmt                   |
| `yarn typecheck`                 | TypeScript without emitting      |

Docker: `docker build -t notification-service .` then `docker run -p 3000:3000 notification-service`.

## Conventions

- Env vars: declare them in `src/config/env.schema.ts` and `.env.example`.
- Payloads and DTOs: zod schemas. HTTP DTOs extend `createZodDto(schema)` and are validated globally. Queue consumers extend `BaseBullMQConsumer`, which validates job data with the consumer's `schema`.
- Errors: throw Nest's `HttpException`s. Every error response is `{ statusCode, error, message, requestId, errors? }`.
- Health checks: `/health/live`, `/health/ready`. Add dependency indicators (Redis, DB, ...) to `ready` only.
- Logging: use Nest's `Logger` or `PinoLogger`. Logs are JSON on stdout, and each line carries `service` and `requestId` (`x-request-id`).
- Commits: [Conventional Commits](https://www.conventionalcommits.org/), checked by commitlint. Git hooks run format, lint and typecheck before a commit and unit tests before a push.
