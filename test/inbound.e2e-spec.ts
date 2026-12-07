import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module.js';

describe('Inbound HTTP (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /notifications', () => {
    it('accepts a valid notification event', async () => {
      await request(app.getHttpServer())
        .post('/notifications')
        .send({
          type: 'user.welcome',
          recipient: { userId: 'u1', email: 'jane@example.com' },
          data: { name: 'Jane' },
        })
        .expect(202);
    });

    it('rejects an unknown notification type', async () => {
      const response = await request(app.getHttpServer())
        .post('/notifications')
        .send({ type: 'does.not.exist', data: {} })
        .expect(400);

      expect(response.body.errors).toEqual([{ path: 'type', message: expect.any(String) }]);
    });
  });

  describe('POST /alerts/alertmanager', () => {
    it('accepts an Alertmanager webhook payload', async () => {
      await request(app.getHttpServer())
        .post('/alerts/alertmanager')
        .send({
          version: '4',
          status: 'firing',
          alerts: [{ status: 'firing', labels: { alertname: 'HighCPU', severity: 'critical' } }],
        })
        .expect(202);
    });

    it('rejects a payload without alerts', async () => {
      await request(app.getHttpServer())
        .post('/alerts/alertmanager')
        .send({ status: 'firing', alerts: [] })
        .expect(400);
    });
  });
});
