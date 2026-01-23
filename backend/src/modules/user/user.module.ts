/**
 * User Module
 * 
 * DDD: Orchestrates all layers for User bounded context
 * - Registers domain handlers (commands, queries, events)
 * - Binds repository interface to implementation
 * - Registers controllers
 * 
 * Reference: Clean Architecture - dependency injection
 */

import { Module, forwardRef } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { VideoModule } from '../video/video.module';
import { StorageModule } from '../storage/storage.module';

// Infrastructure
import { UserOrmEntity } from './infrastructure/persistence/typeorm/entities/user.orm-entity';
import { UserSettingsOrmEntity } from './infrastructure/persistence/typeorm/entities/user-settings.orm-entity';
import { WatchHistoryOrmEntity } from './infrastructure/persistence/typeorm/entities/watch-history.orm-entity';
import { FavoriteOrmEntity } from './infrastructure/persistence/typeorm/entities/favorite.orm-entity';
import { SubscriptionOrmEntity } from './infrastructure/persistence/typeorm/entities/subscription.orm-entity';
import { CreatorApplicationOrmEntity } from './infrastructure/persistence/typeorm/entities/creator-application.orm-entity';
import { VideoOrmEntity } from '../video/infrastructure/persistence/typeorm/entities/video.orm-entity';
import { UserRepository } from './infrastructure/persistence/typeorm/repositories/user.repository';
import { WatchHistoryRepository } from './infrastructure/persistence/typeorm/repositories/watch-history.repository';
import { FavoriteRepository } from './infrastructure/persistence/typeorm/repositories/favorite.repository';
import { CreatorApplicationRepository } from './infrastructure/persistence/typeorm/repositories/creator-application.repository';
import { UserMapper } from './infrastructure/persistence/typeorm/mappers/user.mapper';
import { JwtStrategy } from './infrastructure/auth/jwt.strategy';

// Application - Commands
import { RegisterUserHandler } from './application/commands/register-user/register-user.handler';
import { LoginUserHandler } from './application/commands/login-user/login-user.handler';
import { TrackVideoViewHandler } from './application/commands/track-video-view/track-video-view.handler';
import { AddToFavoritesHandler } from './application/commands/add-to-favorites/add-to-favorites.handler';
import { RemoveFromFavoritesHandler } from './application/commands/remove-from-favorites/remove-from-favorites.handler';
import { GetWatchHistoryHandler } from './application/queries/get-watch-history/get-watch-history.handler';
import { GetFavoritesHandler } from './application/queries/get-favorites/get-favorites.handler';

// Application - Queries
import { GetUserByIdHandler } from './application/queries/get-user-by-id/get-user-by-id.handler';

// Presentation
import { AuthController } from './presentation/http/controllers/auth.controller';
import { HistoryController } from './presentation/http/controllers/history.controller';
import { FavoritesController } from './presentation/http/controllers/favorites.controller';
import { UserController } from './presentation/http/controllers/user.controller';
import { UploadAvatarController } from './presentation/http/controllers/upload-avatar.controller';
import { AdminUserController } from './presentation/http/controllers/admin-user.controller';

// Repository tokens
import { USER_REPOSITORY } from './domain/repositories/user.repository.interface';
import { WATCH_HISTORY_REPOSITORY } from './domain/repositories/watch-history.repository.interface';
import { FAVORITE_REPOSITORY } from './domain/repositories/favorite.repository.interface';

import { DeleteHistoryEntryHandler } from './application/commands/delete-history-entry/delete-history-entry.handler';
import { ClearWatchHistoryHandler } from './application/commands/clear-watch-history/clear-watch-history.handler';
import { UpdateProfileHandler } from './application/commands/update-profile/update-profile.handler';
import { SubscribeHandler } from './application/commands/subscribe/subscribe.handler';
import { UnsubscribeHandler } from './application/commands/unsubscribe/unsubscribe.handler';
import { GetUserProfileHandler } from './application/queries/get-user-profile/get-user-profile.handler';
import { GetSubscribersCountHandler } from './application/queries/get-subscribers-count/get-subscribers-count.handler';
import { GetMyVideosHandler } from './application/queries/get-my-videos/get-my-videos.handler';
import { GetCreatorAnalyticsHandler } from './application/queries/get-creator-analytics/get-creator-analytics.handler';
import { GetMyVideosCommentsHandler } from './application/queries/get-my-videos-comments/get-my-videos-comments.handler';
import { GetCreatorVideosHandler } from './application/queries/get-creator-videos/get-creator-videos.handler';
import { ApplyCreatorHandler } from './application/commands/apply-creator/apply-creator.handler';
import { BanCreatorHandler } from './application/commands/ban-creator/ban-creator.handler';
import { UnbanCreatorHandler } from './application/commands/unban-creator/unban-creator.handler';
import { BanUserHandler } from './application/commands/ban-user/ban-user.handler';
import { UnbanUserHandler } from './application/commands/unban-user/unban-user.handler';
import { UpdateSettingsHandler } from './application/commands/update-settings/update-settings.handler';
import { GetUserSettingsHandler } from './application/queries/get-user-settings/get-user-settings.handler';
import { RefreshTokenHandler } from './application/commands/refresh-token/refresh-token.handler';

const CommandHandlers = [
  RegisterUserHandler,
  LoginUserHandler,
  TrackVideoViewHandler,
  AddToFavoritesHandler,
  RemoveFromFavoritesHandler,
  DeleteHistoryEntryHandler,
  ClearWatchHistoryHandler,
  UpdateProfileHandler,
  SubscribeHandler,
  UnsubscribeHandler,
  ApplyCreatorHandler,
  BanCreatorHandler,
  UnbanCreatorHandler,
  BanUserHandler,
  UnbanUserHandler,
  UpdateSettingsHandler,
  RefreshTokenHandler,
];

const QueryHandlers = [
  GetUserByIdHandler,
  GetWatchHistoryHandler,
  GetFavoritesHandler,
  GetUserProfileHandler,
  GetSubscribersCountHandler,
  GetMyVideosHandler,
  GetCreatorAnalyticsHandler,
  GetMyVideosCommentsHandler,
  GetCreatorVideosHandler,  // Admin query for creator videos
  GetUserSettingsHandler,
];
const EventHandlers: never[] = []; // No event handlers yet

@Module({
  imports: [
    CqrsModule,
    PassportModule,
    forwardRef(() => VideoModule), // For VIDEO_REPOSITORY access in TrackVideoViewHandler
    StorageModule, // For avatar upload to MinIO
    TypeOrmModule.forFeature([UserOrmEntity, UserSettingsOrmEntity, WatchHistoryOrmEntity, FavoriteOrmEntity, SubscriptionOrmEntity, CreatorApplicationOrmEntity, VideoOrmEntity]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET') || 'dev-secret-key-change-in-production',
        signOptions: {
          expiresIn: configService.get('JWT_ACCESS_TOKEN_EXPIRATION') || '15m',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController, HistoryController, FavoritesController, UserController, UploadAvatarController, AdminUserController],
  providers: [
    // Infrastructure
    UserMapper,
    // Repository bindings (token → implementation)
    {
      provide: USER_REPOSITORY,
      useClass: UserRepository,
    },
    {
      provide: WATCH_HISTORY_REPOSITORY,
      useClass: WatchHistoryRepository,
    },
    {
      provide: FAVORITE_REPOSITORY,
      useClass: FavoriteRepository,
    },
    // Creator Application Repository
    CreatorApplicationRepository,
    // JWT Strategy (Passport)
    JwtStrategy,
    // CQRS handlers
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
  exports: [USER_REPOSITORY, WATCH_HISTORY_REPOSITORY, FAVORITE_REPOSITORY, UserMapper, CreatorApplicationRepository],
})
export class UserModule {}
