/**
 * Grabber Module
 * 
 * DDD: Orchestrates Grabber bounded context
 * - Registers infrastructure (TypeORM, repositories, mappers)
 * - Registers application services
 * - Exports services for other modules
 * 
 * Reference: Clean Architecture - dependency injection
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

// Infrastructure
import { GrabJobOrmEntity } from './infrastructure/persistence/typeorm/entities/grab-job.orm-entity';
import { CrawlerConfigOrmEntity } from './infrastructure/persistence/typeorm/entities/crawler-config.orm-entity';
import { GrabJobRepository } from './infrastructure/persistence/typeorm/repositories/grab-job.repository';
import { CrawlerConfigRepository } from './infrastructure/persistence/typeorm/repositories/crawler-config.repository';
import { GrabJobMapper } from './infrastructure/persistence/typeorm/mappers/grab-job.mapper';
import { CrawlerConfigMapper } from './infrastructure/persistence/typeorm/mappers/crawler-config.mapper';
import { GrabberProcessor } from './infrastructure/processors/grabber.processor';
import { AutoGrabberScheduler } from './infrastructure/scheduler/auto-grabber.scheduler';

// Application - Services
import { VideoExtractorService } from './application/services/video-extractor.service';
import { SiteCrawlerService } from './application/services/site-crawler.service';

// Application - Commands
import { CreateGrabJobHandler } from './application/commands/create-grab-job/create-grab-job.handler';
import { RetryGrabJobHandler } from './application/commands/retry-grab-job/retry-grab-job.handler';
import { RunAutoGrabberHandler } from './application/commands/run-auto-grabber/run-auto-grabber.handler';
import { CreateCrawlerConfigHandler } from './application/commands/create-crawler-config/create-crawler-config.handler';
import { PauseCrawlerConfigHandler } from './application/commands/pause-crawler-config/pause-crawler-config.handler';
import { ResumeCrawlerConfigHandler } from './application/commands/resume-crawler-config/resume-crawler-config.handler';
import { DeleteCrawlerConfigHandler } from './application/commands/delete-crawler-config/delete-crawler-config.handler';

// Application - Queries
import { GetGrabJobHandler } from './application/queries/get-grab-job/get-grab-job.handler';
import { ListGrabJobsHandler } from './application/queries/list-grab-jobs/list-grab-jobs.handler';
import { GetAllCrawlerConfigsHandler } from './application/queries/get-all-crawler-configs/get-all-crawler-configs.handler';
import { GetCrawlerConfigByIdHandler } from './application/queries/get-crawler-config-by-id/get-crawler-config-by-id.handler';

// Presentation
import { GrabberController } from './presentation/http/controllers/grabber.controller';
import { CrawlerAdminController } from './presentation/http/controllers/crawler-admin.controller';

// Repository tokens
import { GRAB_JOB_REPOSITORY } from './domain/repositories/grab-job.repository.interface';
import { CRAWLER_CONFIG_REPOSITORY } from './domain/repositories/crawler-config.repository.interface';

// External modules
import { StorageModule } from '../storage/storage.module';
import { VideoModule } from '../video/video.module';

const CommandHandlers = [
  CreateGrabJobHandler,
  RetryGrabJobHandler,
  RunAutoGrabberHandler,
  CreateCrawlerConfigHandler,
  PauseCrawlerConfigHandler,
  ResumeCrawlerConfigHandler,
  DeleteCrawlerConfigHandler,
];
const QueryHandlers = [
  GetGrabJobHandler,
  ListGrabJobsHandler,
  GetAllCrawlerConfigsHandler,
  GetCrawlerConfigByIdHandler,
];
const EventHandlers: never[] = []; // No event handlers yet

@Module({
  imports: [
    CqrsModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{
      ttl: 60000, // 1 minute
      limit: 10, // 10 requests per minute (SECURITY_PLAN.md)
    }]),
    TypeOrmModule.forFeature([GrabJobOrmEntity, CrawlerConfigOrmEntity]),
    BullModule.registerQueue({
      name: 'grab-jobs',
    }),
    StorageModule, // For video uploads
    VideoModule, // For video entity creation
    VideoModule, // For CategoryDetectionService dependency injection
  ],
  controllers: [GrabberController, CrawlerAdminController],
  providers: [
    // Infrastructure
    GrabJobMapper,
    CrawlerConfigMapper,
    GrabberProcessor,
    AutoGrabberScheduler,
    // Repository bindings (token → implementation)
    {
      provide: GRAB_JOB_REPOSITORY,
      useClass: GrabJobRepository,
    },
    {
      provide: CRAWLER_CONFIG_REPOSITORY,
      useClass: CrawlerConfigRepository,
    },
    // Application Services
    VideoExtractorService,
    SiteCrawlerService,
    // CQRS handlers
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
  exports: [GRAB_JOB_REPOSITORY],
})
export class GrabberModule {}
