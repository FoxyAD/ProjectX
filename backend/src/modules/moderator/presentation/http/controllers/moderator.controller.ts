/**
 * Moderator Controller
 * 
 * Presentation: HTTP endpoints for content moderation
 * 
 * Security: ModeratorGuard + JwtAuthGuard (SECURITY_PLAN.md)
 * Architecture: CQRS pattern (CODING_STANDARDS.md)
 */

import { Controller, Get, Put, Param, UseGuards, Query, HttpException, HttpStatus, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { ModeratorGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { GetModerationQueueQuery } from '../../../application/queries/get-moderation-queue/get-moderation-queue.query';
import { GetReportsQuery } from '../../../application/queries/get-reports/get-reports.query';
import { GetCommentsForModerationQuery } from '../../../application/queries/get-comments-for-moderation/get-comments-for-moderation.query';
import { GetVideosForReviewQuery } from '../../../application/queries/get-videos-for-review/get-videos-for-review.query';
import { ApproveVideoCommand } from '../../../application/commands/approve-video/approve-video.command';
import { RejectVideoCommand } from '../../../application/commands/reject-video/reject-video.command';
import { ApproveCommentCommand } from '../../../application/commands/approve-comment/approve-comment.command';
import { RejectCommentCommand } from '../../../application/commands/reject-comment/reject-comment.command';

@ApiTags('moderator')
@Controller('moderator')
@UseGuards(JwtAuthGuard, ModeratorGuard)
@ApiBearerAuth()
@Throttle({ default: { limit: 60, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class ModeratorController {
  // Logger removed - not used
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('queue')
  @ApiOperation({ summary: 'Get moderation queue' })
  @ApiResponse({ status: 200, description: 'Moderation queue retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Moderator role required' })
  async getQueue(
    @Query('limit') limit: number = 50,
    @Query('offset') offset: number = 0,
  ) {
    try {
      const query = new GetModerationQueueQuery(limit, offset);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch moderation queue',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('reports')
  @ApiOperation({ summary: 'Get user reports' })
  @ApiResponse({ status: 200, description: 'Reports retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Moderator role required' })
  async getReports(
    @Query('status') status: string = 'pending',
    @Query('limit') limit: number = 50,
    @Query('offset') offset: number = 0,
  ) {
    try {
      const query = new GetReportsQuery(status, limit, offset);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch reports',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('comments')
  @ApiOperation({ summary: 'Get comments for moderation' })
  @ApiResponse({ status: 200, description: 'Comments retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Moderator role required' })
  async getComments(
    @Query('status') status: string = 'all',
    @Query('limit') limit: number = 50,
    @Query('offset') offset: number = 0,
  ) {
    try {
      const query = new GetCommentsForModerationQuery(status, limit, offset);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch comments',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('videos')
  @ApiOperation({ summary: 'Get videos for review' })
  @ApiResponse({ status: 200, description: 'Videos retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Moderator role required' })
  async getVideos(
    @Query('status') status: string = 'pending',
    @Query('limit') limit: number = 50,
    @Query('offset') offset: number = 0,
  ) {
    try {
      const query = new GetVideosForReviewQuery(status, limit, offset);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch videos',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('videos/:id/approve')
  @ApiOperation({ summary: 'Approve video' })
  @ApiResponse({ status: 200, description: 'Video approved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Moderator role required' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async approveVideo(
    @Param('id') videoId: string,
    @CurrentUser() user: CurrentUserData,
    @Body('reason') reason?: string,
  ) {
    try {
      const command = new ApproveVideoCommand(videoId, user.userId, reason);
      return await this.commandBus.execute(command);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to approve video',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('videos/:id/reject')
  @ApiOperation({ summary: 'Reject video' })
  @ApiResponse({ status: 200, description: 'Video rejected successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Moderator role required' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async rejectVideo(
    @Param('id') videoId: string,
    @CurrentUser() user: CurrentUserData,
    @Body('reason') reason?: string,
  ) {
    try {
      const command = new RejectVideoCommand(videoId, user.userId, reason);
      return await this.commandBus.execute(command);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to reject video',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('comments/:id/approve')
  @ApiOperation({ summary: 'Approve comment' })
  @ApiResponse({ status: 200, description: 'Comment approved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Moderator role required' })
  @ApiResponse({ status: 404, description: 'Comment not found' })
  async approveComment(
    @Param('id') commentId: string,
    @CurrentUser() user: CurrentUserData,
    @Body('reason') reason?: string,
  ) {
    try {
      const command = new ApproveCommentCommand(commentId, user.userId, reason);
      await this.commandBus.execute(command);
      return { message: 'Comment approved successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to approve comment',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('comments/:id/reject')
  @ApiOperation({ summary: 'Reject comment' })
  @ApiResponse({ status: 200, description: 'Comment rejected successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Moderator role required' })
  @ApiResponse({ status: 404, description: 'Comment not found' })
  async rejectComment(
    @Param('id') commentId: string,
    @CurrentUser() user: CurrentUserData,
    @Body('reason') reason?: string,
  ) {
    try {
      const command = new RejectCommentCommand(commentId, user.userId, reason);
      await this.commandBus.execute(command);
      return { message: 'Comment rejected successfully' };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to reject comment',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
