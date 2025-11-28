/**
 * Moderator Module
 * 
 * Module: Registers all moderator-related components
 * 
 * Security: ModeratorGuard protects all routes (SECURITY_PLAN.md)
 * Architecture: CQRS pattern with Clean Architecture (CODING_STANDARDS.md)
 */

import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModeratorController } from './presentation/http/controllers/moderator.controller';
import { UserReportOrmEntity } from './infrastructure/persistence/typeorm/entities/user-report.orm-entity';
import { ModerationActionOrmEntity } from './infrastructure/persistence/typeorm/entities/moderation-action.orm-entity';
import { GetModerationQueueHandler } from './application/queries/get-moderation-queue/get-moderation-queue.handler';
import { GetReportsHandler } from './application/queries/get-reports/get-reports.handler';
import { GetCommentsForModerationHandler } from './application/queries/get-comments-for-moderation/get-comments-for-moderation.handler';
import { GetVideosForReviewHandler } from './application/queries/get-videos-for-review/get-videos-for-review.handler';
import { ApproveVideoHandler } from './application/commands/approve-video/approve-video.handler';
import { RejectVideoHandler } from './application/commands/reject-video/reject-video.handler';
import { ApproveCommentHandler } from './application/commands/approve-comment/approve-comment.handler';
import { RejectCommentHandler } from './application/commands/reject-comment/reject-comment.handler';
import { ModeratorGuard } from './infrastructure/auth/moderator.guard';
import { CommentEntity } from '../comment/infrastructure/persistence/typeorm/comment.orm-entity';
import { VideoOrmEntity } from '../video/infrastructure/persistence/typeorm/entities/video.orm-entity';

const CommandHandlers = [
  ApproveVideoHandler,
  RejectVideoHandler,
  ApproveCommentHandler,
  RejectCommentHandler,
];

const QueryHandlers = [
  GetModerationQueueHandler,
  GetReportsHandler,
  GetCommentsForModerationHandler,
  GetVideosForReviewHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([UserReportOrmEntity, ModerationActionOrmEntity, CommentEntity, VideoOrmEntity]),
  ],
  controllers: [ModeratorController],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    ModeratorGuard,
  ],
  exports: [ModeratorGuard],
})
export class ModeratorModule {}
