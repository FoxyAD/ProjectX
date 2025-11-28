/**
 * Admin Controller
 * 
 * Admin-only endpoints for dashboard and system management
 */

import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/guards';
import { Roles } from '../../../../../shared/decorators';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { GetDashboardStatsQuery } from '../../../application/queries/get-dashboard-stats/get-dashboard-stats.query';
import { GetAllUsersQuery } from '../../../application/queries/get-all-users/get-all-users.query';
import { GetAllVideosQuery } from '../../../application/queries/get-all-videos/get-all-videos.query';
import { GetSystemHealthQuery } from '../../../application/queries/get-system-health/get-system-health.query';
import { GetAllCommentsQuery } from '../../../application/queries/get-all-comments/get-all-comments.query';
import { GetTranscodingSettingsQuery } from '../../../application/queries/get-transcoding-settings/get-transcoding-settings.query';
import { GetRecentActivityQuery } from '../../../application/queries/get-recent-activity/get-recent-activity.query';
import { GetRecentActivityDto } from '../dto/get-recent-activity.dto';
import { ChangeUserRoleCommand } from '../../../application/commands/change-user-role/change-user-role.command';
import { RetryTranscodingCommand } from '../../../application/commands/retry-transcoding/retry-transcoding.command';
import { DeleteUserCommand } from '../../../application/commands/delete-user/delete-user.command';
import { DeleteCommentCommand } from '../../../application/commands/delete-comment/delete-comment.command';
import { UpdateTranscodingSettingsCommand } from '../../../application/commands/update-transcoding-settings/update-transcoding-settings.command';
import { UpdateTranscodingSettingsDto } from '../../../application/dtos/update-transcoding-settings.dto';
import { ChangeUserRoleDto } from '../dto/change-user-role.dto';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@ApiBearerAuth()
@Throttle({ default: { limit: 100, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class AdminController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @Get('dashboard/stats')
  @ApiOperation({ summary: 'Get dashboard statistics (Admin)' })
  async getDashboardStats() {
    try {
      const query = new GetDashboardStatsQuery();
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch dashboard statistics',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('health')
  @ApiOperation({ summary: 'Get system health status (Admin)' })
  @ApiResponse({ status: 200, description: 'System health metrics' })
  async getSystemHealth() {
    try {
      const query = new GetSystemHealthQuery();
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch system health',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('activity')
  @ApiOperation({ summary: 'Get recent admin activity (Admin)' })
  @ApiResponse({ status: 200, description: 'Recent activity feed' })
  async getRecentActivity(
    @Query() dto: GetRecentActivityDto,
  ) {
    try {
      // SECURITY_PLAN.md line 81-83: Input validation with DTOs
      const query = new GetRecentActivityQuery(dto.limit || 20);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch recent activity',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('videos')
  @ApiOperation({ summary: 'List all videos (Admin)' })
  @ApiResponse({ status: 200, description: 'List of all videos' })
  async getAllVideos(
    @Query('limit') limit: string = '100',
    @Query('offset') offset: string = '0',
    @Query('status') status?: string,
  ) {
    try {
      const query = new GetAllVideosQuery(
        Math.min(parseInt(limit, 10) || 100, 200),
        parseInt(offset, 10) || 0,
        status, // Optional status filter: 'processing', 'ready', 'failed'
      );
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch videos',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('videos/:id/retry-transcoding')
  @ApiOperation({ summary: 'Retry transcoding for failed video (Admin)' })
  @ApiResponse({ status: 200, description: 'Transcoding retry initiated' })
  async retryTranscoding(@Param('id') videoId: string) {
    try {
      const command = new RetryTranscodingCommand(videoId);
      await this.commandBus.execute(command);
      return { message: 'Transcoding retry initiated successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to retry transcoding',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('users')
  @ApiOperation({ summary: 'List all users (Admin)' })
  @ApiResponse({ status: 200, description: 'List of all users' })
  async getAllUsers(
    @Query('limit') limit: string = '50',
    @Query('offset') offset: string = '0',
  ) {
    try {
      const query = new GetAllUsersQuery(
        Math.min(parseInt(limit, 10) || 50, 100),
        parseInt(offset, 10) || 0,
      );
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch users',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('users/:id/role')
  @ApiOperation({ summary: 'Change user role (Admin)' })
  @ApiResponse({ status: 200, description: 'User role updated' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async changeUserRole(
    @Param('id') userId: string,
    @Body() dto: ChangeUserRoleDto,
  ) {
    try {
      const command = new ChangeUserRoleCommand(userId, dto.role as 'USER' | 'ADMIN');
      await this.commandBus.execute(command);
      return { message: 'User role updated successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to update user role',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete/ban user (Admin)' })
  @ApiResponse({ status: 200, description: 'User deleted' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async deleteUser(@Param('id') userId: string) {
    try {
      const command = new DeleteUserCommand(userId);
      await this.commandBus.execute(command);
      return { message: 'User deleted successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to delete user',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('comments')
  @ApiOperation({ summary: 'List all comments (Admin)' })
  @ApiResponse({ status: 200, description: 'List of all comments' })
  async getAllComments(
    @Query('limit') limit: string = '100',
    @Query('offset') offset: string = '0',
  ) {
    try {
      const query = new GetAllCommentsQuery(
        Math.min(parseInt(limit, 10) || 100, 200),
        parseInt(offset, 10) || 0,
      );
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch comments',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete('comments/:id')
  @ApiOperation({ summary: 'Delete comment (Admin)' })
  @ApiResponse({ status: 200, description: 'Comment deleted' })
  @ApiResponse({ status: 404, description: 'Comment not found' })
  async deleteComment(
    @Param('id') commentId: string,
    // TODO: Get adminId from JWT token when request context is available
  ) {
    try {
      const command = new DeleteCommentCommand(commentId, 'admin-user-id');
      await this.commandBus.execute(command);
      return { message: 'Comment deleted successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to delete comment',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('settings/transcoding')
  @ApiOperation({ summary: 'Get transcoding settings (Admin)' })
  @ApiResponse({ status: 200, description: 'Transcoding settings' })
  async getTranscodingSettings() {
    try {
      const query = new GetTranscodingSettingsQuery();
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch transcoding settings',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('settings/transcoding')
  @ApiOperation({ summary: 'Update transcoding settings (Admin)' })
  @ApiResponse({ status: 200, description: 'Settings updated' })
  async updateTranscodingSettings(@Body() dto: UpdateTranscodingSettingsDto) {
    try {
      const command = new UpdateTranscodingSettingsCommand(
        dto.resolutions || ['720p', '1080p'],
        dto.videoCodec || 'libx264',
        dto.audioCodec || 'aac',
        dto.videoBitrate || '5000k',
        dto.audioBitrate || '192k',
        dto.preset || 'medium',
        dto.hwAcceleration || false,
      );
      await this.commandBus.execute(command);
      return { message: 'Transcoding settings updated successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to update transcoding settings',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
