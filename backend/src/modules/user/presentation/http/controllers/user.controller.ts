import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CreatorGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { UpdateProfileDto } from '../../../application/commands/update-profile/update-profile.dto';
import { UpdateProfileCommand } from '../../../application/commands/update-profile/update-profile.command';
import { UpdateSettingsDto } from '../../../application/commands/update-settings/update-settings.dto';
import { UpdateSettingsCommand } from '../../../application/commands/update-settings/update-settings.command';
import { GetUserProfileQuery } from '../../../application/queries/get-user-profile/get-user-profile.query';
import { GetUserSettingsQuery } from '../../../application/queries/get-user-settings/get-user-settings.query';
import { GetMyVideosQuery } from '../../../application/queries/get-my-videos/get-my-videos.query';
import { GetCreatorAnalyticsQuery } from '../../../application/queries/get-creator-analytics/get-creator-analytics.query';
import { GetMyVideosCommentsQuery } from '../../../application/queries/get-my-videos-comments/get-my-videos-comments.query';
import { SubscribeCommand } from '../../../application/commands/subscribe/subscribe.command';
import { UnsubscribeCommand } from '../../../application/commands/unsubscribe/unsubscribe.command';
import { ApplyCreatorCommand } from '../../../application/commands/apply-creator/apply-creator.command';
import { ApplyCreatorDto } from '../../../application/dtos/apply-creator.dto';

interface UserSettings {
  profileVisibility: string;
  saveWatchHistory: boolean;
  showFavoritesPublicly: boolean;
  showActivityStatus: boolean;
  autoplay: boolean;
  defaultQuality: string;
  playbackSpeed: string;
  alwaysShowSubtitles: boolean;
  defaultTheaterMode: boolean;
  emailNotifications: boolean;
  notifyNewUploads: boolean;
  notifyComments: boolean;
  notifyLikes: boolean;
  notifyReplies: boolean;
}

@ApiTags('users')
@Controller('users')
@Throttle({ default: { limit: 100, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class UserController {
  // Logger removed - not used

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Current user profile' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@CurrentUser() user: CurrentUserData) {
    try {
      const query = new GetUserProfileQuery(user.userId);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch user profile',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateProfile(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: UpdateProfileDto,
  ) {
    try {
      const command = new UpdateProfileCommand(user.userId, dto);
      await this.commandBus.execute(command);
      return { message: 'Profile updated successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to update profile',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('me/settings')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user settings' })
  @ApiResponse({ status: 200, description: 'User settings' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getSettings(@CurrentUser() user: CurrentUserData): Promise<UserSettings> {
    try {
      const query = new GetUserSettingsQuery(user.userId);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch settings',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('me/settings')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current user settings' })
  @ApiResponse({ status: 200, description: 'Settings updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateSettings(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: UpdateSettingsDto,
  ): Promise<UserSettings> {
    try {
      const command = new UpdateSettingsCommand(user.userId, dto);
      return await this.commandBus.execute(command);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to update settings',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('me/videos')
  @UseGuards(JwtAuthGuard, CreatorGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user uploaded videos' })
  @ApiResponse({ status: 200, description: 'List of user videos' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMyVideos(
    @CurrentUser() user: CurrentUserData,
    @Query('limit') limit: number = 50,
    @Query('offset') offset: number = 0,
  ) {
    try {
      const query = new GetMyVideosQuery(user.userId, limit, offset);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch videos',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('me/analytics')
  @UseGuards(JwtAuthGuard, CreatorGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get creator analytics' })
  @ApiResponse({ status: 200, description: 'Creator analytics data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getCreatorAnalytics(@CurrentUser() user: CurrentUserData) {
    try {
      const query = new GetCreatorAnalyticsQuery(user.userId);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch analytics',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('me/videos/comments')
  @UseGuards(JwtAuthGuard, CreatorGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get comments on current user videos' })
  @ApiResponse({ status: 200, description: 'Comments on user videos' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMyVideosComments(
    @CurrentUser() user: CurrentUserData,
    @Query('limit') limit: number = 50,
    @Query('offset') offset: number = 0,
  ) {
    try {
      const query = new GetMyVideosCommentsQuery(user.userId, limit, offset);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch comments',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post(':userId/subscribe')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Subscribe to user' })
  @ApiResponse({ status: 200, description: 'Subscribed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async subscribe(
    @Param('userId') userId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      const command = new SubscribeCommand(user.userId, userId);
      await this.commandBus.execute(command);
      return { message: 'Subscribed successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to subscribe',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':userId/subscribe')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Unsubscribe from user' })
  @ApiResponse({ status: 200, description: 'Unsubscribed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async unsubscribe(
    @Param('userId') userId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      const command = new UnsubscribeCommand(user.userId, userId);
      await this.commandBus.execute(command);
      return { message: 'Unsubscribed successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to unsubscribe',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('apply-creator')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Apply to become a creator' })
  @ApiResponse({ status: 200, description: 'Application submitted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid application data or already a creator' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async applyCreator(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: ApplyCreatorDto,
  ) {
    try {
      const command = new ApplyCreatorCommand(
        user.userId,
        dto.displayName,
        dto.bio,
        dto.contentCategory,
        dto.socialLinks || '',
        dto.websiteUrl || '',
      );
      const result = await this.commandBus.execute(command);
      return {
        message: 'Creator application submitted successfully',
        applicationId: result.applicationId,
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to submit creator application',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
