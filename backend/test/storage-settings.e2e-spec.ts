import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Storage Settings E2E Test', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Apply same validation pipe as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    
    app.setGlobalPrefix('api/v1');
    await app.init();

    // Login as admin to get token
    const loginResponse = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Admin123!',
      });

    authToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/admin/settings/storage/test', () => {
    it('should accept SFTP port as NUMBER', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/admin/settings/storage/test')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          provider: 'sftp',
          sftpHost: 'cloud.juicybay.com',
          sftpPort: 2222, // NUMBER
          sftpUsername: 'velled',
          sftpPassword: 'test123',
          sftpBasePath: '/',
        })
        .expect(201);

      expect(response.body.success).toBe(true);
    });

    it('should convert SFTP port STRING to NUMBER automatically', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/admin/settings/storage/test')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          provider: 'sftp',
          sftpHost: 'cloud.juicybay.com',
          sftpPort: '2222', // STRING - should be auto-converted!
          sftpUsername: 'velled',
          sftpPassword: 'test123',
          sftpBasePath: '/',
        })
        .expect(201);

      expect(response.body.success).toBe(true);
    });

    it('should reject invalid port (non-numeric string)', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/admin/settings/storage/test')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          provider: 'sftp',
          sftpHost: 'cloud.juicybay.com',
          sftpPort: 'abc', // Invalid
          sftpUsername: 'velled',
          sftpPassword: 'test123',
          sftpBasePath: '/',
        })
        .expect(400);
    });
  });
});
