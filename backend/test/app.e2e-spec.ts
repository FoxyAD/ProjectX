/**
 * E2E Tests - App Health Check
 * 
 * Basic end-to-end tests for application health
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health Check', () => {
    it('/api/v1/admin/health (GET) - should return health status', () => {
      return request(app.getHttpServer())
        .get('/api/v1/admin/health')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('timestamp');
        });
    });
  });

  describe('Authentication', () => {
    it('/api/v1/auth/login (POST) - should reject invalid credentials', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'invalid@test.com', password: 'wrong' })
        .expect(401);
    });

    it('/api/v1/auth/register (POST) - should validate email format', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ email: 'invalid-email', password: 'test123' })
        .expect(400);
    });
  });

  describe('Videos', () => {
    it('/api/v1/videos (GET) - should return video list', () => {
      return request(app.getHttpServer())
        .get('/api/v1/videos')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('videos');
          expect(Array.isArray(res.body.videos)).toBe(true);
        });
    });
  });
});
