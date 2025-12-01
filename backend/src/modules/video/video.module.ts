/**
 * Video Module
 * 
 * DDD: Orchestrates all layers for Video bounded context
 * - Registers domain handlers (commands, queries, events)
 * - Binds repository interface to implementation
 * - Registers controllers
 * 
 * Reference: Clean Architecture - dependency injection
 * Reference: INDEX.md Section 3 - Module setup
 */

import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StorageModule } from '../storage/storage.module';
import { CategoryModule } from '../category/category.module';

// Infrastructure
import { VideoOrmEntity } from './infrastructure/persistence/typeorm/entities/video.orm-entity';
import { VideoLikeOrmEntity } from './infrastructure/persistence/typeorm/entities/video-like.orm-entity';
import { VideoCategoryOrmEntity } from './infrastructure/persistence/typeorm/entities/video-category.orm-entity';
import { CommentEntity } from '../comment/infrastructure/persistence/typeorm/comment.orm-entity';
import { FavoriteOrmEntity } from '../user/infrastructure/persistence/typeorm/entities/favorite.orm-entity';
import { VideoRepository } from './infrastructure/persistence/typeorm/repositories/video.repository';
import { VideoMapper } from './infrastructure/persistence/typeorm/mappers/video.mapper';

// Application - Commands
import { CreateVideoHandler } from './application/commands/create-video/create-video.handler';
import { UpdateVideoHandler } from './application/commands/update-video/update-video.handler';
import { DetectNSFWHandler } from './application/commands/detect-nsfw/detect-nsfw.handler';
import { DetectIntroOutroHandler } from './application/commands/detect-intro-outro/detect-intro-outro.handler';
import { LikeVideoHandler } from './application/commands/like-video/like-video.handler';
import { DislikeVideoHandler } from './application/commands/dislike-video/dislike-video.handler';
import { RemoveLikeHandler } from './application/commands/remove-like/remove-like.handler';
import { AttachCategoriesHandler } from './application/commands/attach-categories/attach-categories.handler';

// Application - Queries
import { GetVideoByIdHandler } from './application/queries/get-video-by-id/get-video-by-id.handler';
import { SearchVideosHandler } from './application/queries/search-videos.handler';
import { CheckDuplicateHandler } from './application/queries/check-duplicate/check-duplicate.handler';
import { GetRelatedVideosHandler } from './application/queries/get-related-videos/get-related-videos.handler';

// Domain Services
import { NsfwDetectionService } from './domain/services/nsfw-detection.service';

// Application Services
import { CategoryDetectionService } from './application/services/category-detection.service';

// Infrastructure - AI & Analysis
import { VideoHashService } from './infrastructure/hash/video-hash.service';
import { SceneAnalysisService } from './infrastructure/analysis/scene-analysis.service';
import { VideoTrimmerService } from './infrastructure/trimming/video-trimmer.service';

// Presentation
import { VideoController } from './presentation/http/controllers/video.controller';
import { SearchController } from './presentation/http/controllers/search.controller';
import { NSFWController } from './presentation/http/controllers/nsfw.controller';
import { DuplicateController } from './presentation/http/controllers/duplicate.controller';
import { UploadController } from './presentation/http/controllers/upload.controller';

// Repository token
import { VIDEO_REPOSITORY } from './domain/repositories/video.repository.interface';

import { DeleteVideoHandler } from './application/commands/delete-video/delete-video.handler';
import { IncrementViewsHandler } from './application/commands/increment-views/increment-views.handler';

const CommandHandlers = [
  CreateVideoHandler,
  UpdateVideoHandler,
  DetectNSFWHandler,
  DetectIntroOutroHandler,
  LikeVideoHandler,
  DislikeVideoHandler,
  RemoveLikeHandler,
  DeleteVideoHandler,
  AttachCategoriesHandler,
  IncrementViewsHandler,
];
const QueryHandlers = [GetVideoByIdHandler, SearchVideosHandler, CheckDuplicateHandler, GetRelatedVideosHandler];
const EventHandlers: never[] = []; // No event handlers yet

@Module({
  imports: [
    TypeOrmModule.forFeature([VideoOrmEntity, VideoLikeOrmEntity, VideoCategoryOrmEntity, CommentEntity, FavoriteOrmEntity]),
    CqrsModule,
    StorageModule,
    CategoryModule,
  ],
  controllers: [VideoController, SearchController, NSFWController, DuplicateController, UploadController],
  providers: [
    // Infrastructure
    VideoMapper,
    // Domain services
    NsfwDetectionService,
    // Application services
    CategoryDetectionService,
    // Infrastructure services
    VideoHashService,
    SceneAnalysisService,
    VideoTrimmerService,
    // Repository binding (token → implementation)
    {
      provide: VIDEO_REPOSITORY,
      useClass: VideoRepository,
    },
    // CQRS handlers
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
  exports: [VIDEO_REPOSITORY, VideoTrimmerService, CategoryDetectionService],
})
export class VideoModule {}
