/**
 * Transcoder Module
 * 
 * DDD: Orchestrates Transcoder bounded context
 * - Registers infrastructure (TypeORM, repositories, mappers)
 * - Registers application services
 * - Registers BullMQ processor
 * 
 * Reference: Clean Architecture - dependency injection
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { BullModule } from '@nestjs/bullmq';

// Infrastructure
import { TranscodeJobOrmEntity } from './infrastructure/persistence/typeorm/entities/transcode-job.orm-entity';
import { TranscodeJobRepository } from './infrastructure/persistence/typeorm/repositories/transcode-job.repository';
import { TranscodeJobMapper } from './infrastructure/persistence/typeorm/mappers/transcode-job.mapper';
import { TranscoderProcessor } from './infrastructure/processors/transcoder.processor';

// Application - Services
import { FFmpegService } from './application/services/ffmpeg.service';

// Application - Commands
import { CreateTranscodeJobHandler } from './application/commands/create-transcode-job/create-transcode-job.handler';

// Repository token
import { TRANSCODE_JOB_REPOSITORY } from './domain/repositories/transcode-job.repository.interface';

// External modules
import { StorageModule } from '../storage/storage.module';
import { VideoModule } from '../video/video.module';

const CommandHandlers = [CreateTranscodeJobHandler];
const QueryHandlers: never[] = []; // No query handlers yet
const EventHandlers: never[] = []; // No event handlers yet

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([TranscodeJobOrmEntity]),
    BullModule.registerQueue({
      name: 'transcode-jobs',
    }),
    StorageModule, // For video uploads/downloads
    VideoModule, // For video entity updates
  ],
  providers: [
    // Infrastructure
    TranscodeJobMapper,
    TranscoderProcessor,
    // Repository binding (token → implementation)
    {
      provide: TRANSCODE_JOB_REPOSITORY,
      useClass: TranscodeJobRepository,
    },
    // Application Services
    FFmpegService,
    // CQRS handlers
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
  exports: [TRANSCODE_JOB_REPOSITORY],
})
export class TranscoderModule {}
