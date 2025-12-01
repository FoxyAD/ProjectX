/**
 * App Module - Root Module
 * 
 * DDD: Infrastructure setup and module orchestration
 * - Database connection (TypeORM)
 * - Redis connection
 * - CQRS setup
 * - Module imports
 */

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { CqrsModule } from '@nestjs/cqrs';
import { BullModule } from '@nestjs/bullmq';
import { UserModule } from './modules/user/user.module';
import { VideoModule } from './modules/video/video.module';
import { StorageModule } from './modules/storage/storage.module';
import { GrabberModule } from './modules/grabber/grabber.module';
import { TranscoderModule } from './modules/transcoder/transcoder.module';
import { CategoryModule } from './modules/category/category.module';
import { AdminModule } from './modules/admin/admin.module';
import { CommentModule } from './modules/comment/comment.module';
import { ModeratorModule } from './modules/moderator/moderator.module';
import { NotificationModule } from './modules/notification/notification.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Rate Limiting: Permissive for development, strict in production
    ThrottlerModule.forRoot([{
      ttl: 60000, // 60 seconds
      limit: process.env.NODE_ENV === 'production' ? 100 : 10000, // 10000 req/min in dev, 100 in prod
    }]),

    // Database (PostgreSQL 16)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        entities: [
          __dirname + '/**/*.orm-entity{.ts,.js}',
          __dirname + '/**/*.schema{.ts,.js}',
        ],
        // Migrations are run separately, not auto-loaded
        migrationsRun: false,
        // In production test, use synchronize to create tables
        synchronize: process.env.NODE_ENV !== 'production' || configService.get('DB_SYNCHRONIZE') === 'true',
        logging: configService.get('DB_LOGGING') === 'true',
      }),
      inject: [ConfigService],
    }),

    // BullMQ (Job Queue with Redis)
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
          password: configService.get<string>('REDIS_PASSWORD'),
        },
      }),
    }),

    // CQRS
    CqrsModule,

    // Domain modules
    UserModule,
    VideoModule,
    AdminModule,
    ModeratorModule,
    GrabberModule,
    CommentModule,
    TranscoderModule,
    CategoryModule,
    StorageModule,
    NotificationModule,
  ],
  controllers: [HealthController],
  providers: [
    // Global ThrottlerGuard for rate limiting (100 req/min per IP)
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
