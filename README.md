# notification-service

Shared notification service for the team. It covers two use cases behind one pipeline:

- **User notifications**: email, SMS, in-app notifications (a `notifications` table) and web/mobile push, sent to users and admins.
- **System alerts**: system status and incident reports for developers on Slack and Telegram, from sources such as Grafana/Prometheus Alertmanager, background jobs, AWS Health events and Amazon Q.

Events come in through BullMQ, SQS or HTTP from other services. New sources and channels are added without changing the core.

## Scope

| Inputs        | Status         | Outputs (channels) | Status              |
| ------------- | -------------- | ------------------ | ------------------- |
| BullMQ worker | ✅ Implemented | Email              | 🧪 Stub (logs only) |
| HTTP API      | ✅ Implemented | SMS                | 🚧 Planned          |
| AWS SQS       | 🚧 Planned     | In-app (DB inbox)  | 🚧 Planned          |
|               |                | Web / mobile push  | 🚧 Planned          |
|               |                | Slack, Telegram    | 🚧 Planned          |

## Architecture

```
 BullMQ ─┐                                                                                       ┌─► Email / SMS
 SQS ────┼─► Inbound adapter ─► validate / normalize ─► NotificationService ─► Channel registry ─┼─► In-app / Push
 HTTP ───┘   (one per source)    (zod schema)            (route + dispatch)                      └─► Slack / Telegram
```

Design principles (SOLID):

- **Dependency injection**: everything is a Nest provider, and dependencies are injected by token (`REDIS_CLIENT`, `NOTIFICATION_CHANNELS`).
- **Open/closed**: adding a source or a channel means adding a class, not editing the dispatcher.
- **Adapter pattern on both sides**: inbound adapters turn each source's format into one internal payload, and channel adapters wrap each provider (SMTP/SES, Twilio, Slack API, ...) behind the `NotificationChannel` interface.
- **Strategy registry**: `NotificationService` picks the channel by `type` from the injected channel list. It never imports concrete channels.

## Project structure

```
src/
  notification/
    channels/     # outbound adapters, implement NotificationChannel
    consumers/    # inbound adapters (BullMQ, later SQS)
    notification.controller.ts   # HTTP inbound
    notification.service.ts      # dispatch to channels
    notification.schema.ts       # zod payload schema shared by all sources
  config/ redis/ health/ logger/ common/   # infrastructure
```

## Extending

**Add a channel**

1. Add its message schema to the `channel` discriminated union in `notification.schema.ts`.
2. Create `channels/<name>.channel.ts` that implements `NotificationChannel` (`type` + `send()`).
3. Register it in `NotificationModule`: add it to `providers` and to the `inject` list of the `NOTIFICATION_CHANNELS` factory.

**Add an event source**

Create an adapter (a consumer or controller) that receives the raw event, validates it with `notificationPayloadSchema` (or maps it from the source format first) and calls `NotificationService.handle()`.

## Getting started

Requires Node 24+ and Redis.

```bash
yarn install
cp .env.example .env
docker run -d -p 6379:6379 redis
yarn dev
```

Send a notification over HTTP:

```bash
curl -X POST localhost:3000/notification/notify \
  -H 'content-type: application/json' \
  -d '{"message":{"channel":"email","to":"user@example.com","subject":"Hello","text":"Hi there"}}'
```

Or add a job to the BullMQ queue (`BULLMQ_QUEUE_NAME`) with the same payload as job data.

## Configuration

Env vars are validated at startup in `src/config/env.schema.ts`. See `.env.example`.

| Variable             | Default                  | Description                  |
| -------------------- | ------------------------ | ---------------------------- |
| `PORT`               | `3000`                   | HTTP port                    |
| `SERVICE_NAME`       | `notification-service`   | Log field, Redis client name |
| `LOG_LEVEL`          | `info`                   | pino log level               |
| `REDIS_URL`          | `redis://localhost:6379` | Redis for BullMQ             |
| `BULLMQ_QUEUE_NAME`  | `notification`           | Queue the worker consumes    |
| `BULLMQ_PREFIX`      | `bull`                   | BullMQ key prefix            |
| `BULLMQ_CONCURRENCY` | `5`                      | Jobs processed in parallel   |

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
- Payloads and DTOs: zod schemas. HTTP DTOs extend `createZodDto(schema)` and are validated globally. Queue consumers validate with `schema.safeParse`.
- Errors: throw Nest's `HttpException`s. Every error response is `{ statusCode, error, message, requestId, errors? }`.
- Health checks: `/health/live`, `/health/ready`. Add dependency indicators (Redis, DB, ...) to `ready` only.
- Logging: use Nest's `Logger` or `PinoLogger`. Logs are JSON on stdout, and each line carries `service` and `requestId` (`x-request-id`).
- Commits: [Conventional Commits](https://www.conventionalcommits.org/), checked by commitlint. Git hooks run format, lint and typecheck before a commit and unit tests before a push.
