/**
 * Adult Tube Platform API - Main Entry Point
 * 
 * NestJS 11 Application Bootstrap
 * - Swagger documentation
 * - CORS configuration
 * - Global validation pipe
 * 
 * Reference: ADR-002 - Node.js 22 + NestJS 11
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import helmet from 'helmet';
import * as cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const logger = new Logger('Bootstrap');
  
  // Cookie parser for httpOnly cookie authentication per SECURITY_PLAN.md line 8
  app.use(cookieParser());
  
  // Security: Helmet for HTTP headers
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allow videos to load
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:", "https://api.velled.com"],
        mediaSrc: ["'self'", "https://api.velled.com"],
        connectSrc: ["'self'", "https://api.velled.com"],
        fontSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    } : false, // Disable for development
    hsts: process.env.NODE_ENV === 'production' ? {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    } : false,
    frameguard: { action: 'deny' },
    noSniff: true,
    xssFilter: true,
  }));
  
  // Serve static files from storage directory
  // In Docker: /app/storage (not /app/dist/storage)
  const storagePath = process.env.NODE_ENV === 'production' 
    ? join(__dirname, '..', 'storage')
    : '/app/storage';
  logger.log(`📁 Serving static files from: ${storagePath}`);
  app.useStaticAssets(storagePath, {
    prefix: '/storage/',
    setHeaders: (res) => {
      res.set('Access-Control-Allow-Origin', '*');
      res.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.set('Access-Control-Allow-Headers', 'Content-Type, Range');
      res.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range');
    },
  });

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // CORS - SECURITY_PLAN.md compliant
  // Backend API: https://api.velled.com
  // Frontend: https://velled.com + https://www.velled.com
  const allowedOrigins = process.env.FRONTEND_URL 
    ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
    : [
        'http://localhost:3001', 
        'http://localhost:3000',
        'https://velled.com',
        'https://www.velled.com',
      ];
  
  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      
      // Development: Allow localhost and 127.0.0.1 on any port
      if (process.env.NODE_ENV !== 'production') {
        const isLocalhost = origin.includes('localhost') || origin.includes('127.0.0.1');
        if (isLocalhost) {
          return callback(null, true);
        }
      }
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        logger.warn(`🚫 CORS blocked origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization, Range',
    exposedHeaders: 'Content-Length, Content-Range',
  });

  // Global validation pipe (class-validator)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Note: ThrottlerGuard is applied globally via APP_GUARD provider in app.module.ts

  // Swagger documentation
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Adult Tube Platform API')
      .setDescription('DDD + Clean Architecture API')
      .setVersion('1.0')
      .addTag('auth', 'Authentication endpoints')
      .addTag('users', 'User management')
      .addTag('videos', 'Video management')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`🚀 Application running on: http://localhost:${port}`);
  logger.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
}

bootstrap();
