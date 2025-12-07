/**
 * Admin Module
 * 
 * Centralized admin functionality and dashboard
 */

import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';

// Import modules
import { StorageModule } from '../storage/storage.module';
import { UserModule } from '../user/user.module';

// Import entities for statistics
import { VideoOrmEntity } from '../video/infrastructure/persistence/typeorm/entities/video.orm-entity';
import { UserOrmEntity } from '../user/infrastructure/persistence/typeorm/entities/user.orm-entity';
import { CategoryOrmEntity } from '../category/infrastructure/persistence/typeorm/entities/category.orm-entity';
import { TagOrmEntity } from '../category/infrastructure/persistence/typeorm/entities/tag.orm-entity';
import { SystemSettingSchema } from './infrastructure/persistence/typeorm/entities/system-setting.schema';
import { CreatorApplicationOrmEntity } from '../user/infrastructure/persistence/typeorm/entities/creator-application.orm-entity';
import { CommentEntity } from '../comment/infrastructure/persistence/typeorm/comment.orm-entity';

// Repositories
import { SYSTEM_SETTING_REPOSITORY } from './domain/repositories/system-setting.repository.interface';
import { SystemSettingRepository } from './infrastructure/persistence/typeorm/repositories/system-setting.repository';

// Queries
import { GetDashboardStatsHandler } from './application/queries/get-dashboard-stats/get-dashboard-stats.handler';
import { GetAllUsersHandler } from './application/queries/get-all-users/get-all-users.handler';
import { GetAllVideosHandler } from './application/queries/get-all-videos/get-all-videos.handler';
import { GetAllCommentsHandler } from './application/queries/get-all-comments/get-all-comments.handler';
import { GetTranscodingSettingsHandler } from './application/queries/get-transcoding-settings/get-transcoding-settings.handler';
import { GetStorageSettingsHandler } from './application/queries/get-storage-settings/get-storage-settings.handler';
import { GetSystemHealthHandler } from './application/queries/get-system-health/get-system-health.handler';
import { GetRecentActivityHandler } from './application/queries/get-recent-activity/get-recent-activity.handler';

// Commands
import { ChangeUserRoleHandler } from './application/commands/change-user-role/change-user-role.handler';
import { DeleteUserHandler } from './application/commands/delete-user/delete-user.handler';
import { DeleteCommentHandler } from './application/commands/delete-comment/delete-comment.handler';
import { UpdateTranscodingSettingsHandler } from './application/commands/update-transcoding-settings/update-transcoding-settings.handler';
import { UpdateStorageSettingsHandler } from './application/commands/update-storage-settings/update-storage-settings.handler';
import { ReloadStorageServiceHandler } from './application/commands/reload-storage-service/reload-storage-service.handler';
import { RetryTranscodingHandler } from './application/commands/retry-transcoding/retry-transcoding.handler';

// Controllers
import { AdminController } from './presentation/http/controllers/admin.controller';
import { StatsController } from './presentation/http/controllers/stats.controller';
import { SystemSettingsController } from './presentation/http/controllers/system-settings.controller';
import { CreatorApplicationsController } from './presentation/http/controllers/creator-applications.controller';

const QueryHandlers = [
  GetDashboardStatsHandler,
  GetAllUsersHandler,
  GetAllVideosHandler,
  GetAllCommentsHandler,
  GetTranscodingSettingsHandler,
  GetStorageSettingsHandler,
  GetRecentActivityHandler,
  GetSystemHealthHandler,
];
const CommandHandlers = [
  ChangeUserRoleHandler,
  DeleteUserHandler,
  DeleteCommentHandler,
  UpdateTranscodingSettingsHandler,
  UpdateStorageSettingsHandler,
  ReloadStorageServiceHandler,
  RetryTranscodingHandler,
];

@Module({
  imports: [
    CqrsModule,
    UserModule, // Import for UserRepository and CreatorApplicationRepository
    StorageModule, // CRITICAL: Import pentru StorageConfigService
    BullModule.registerQueue({ name: 'transcoding' }), // For Redis health check
    TypeOrmModule.forFeature([
      VideoOrmEntity,
      UserOrmEntity,
      CategoryOrmEntity,
      TagOrmEntity,
      SystemSettingSchema,
      CreatorApplicationOrmEntity,
      CommentEntity,
    ]),
  ],
  controllers: [AdminController, StatsController, SystemSettingsController, CreatorApplicationsController],
  providers: [
    ...QueryHandlers,
    ...CommandHandlers,
    {
      provide: SYSTEM_SETTING_REPOSITORY,
      useClass: SystemSettingRepository,
    },
  ],
  exports: [],
})
export class AdminModule {}
