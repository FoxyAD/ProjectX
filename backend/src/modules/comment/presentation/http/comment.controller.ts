/**
 * Comment Controller
 * 
 * REFACTORED: Now uses CQRS pattern (CommandBus + QueryBus)
 * Conforms to CODING_STANDARDS.md - Clean Architecture
 */

import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../shared/decorators';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CreateCommentCommand } from '../../application/commands/create-comment/create-comment.command';
import { DeleteCommentCommand } from '../../application/commands/delete-comment/delete-comment.command';
import { LikeCommentCommand } from '../../application/commands/like-comment/like-comment.command';
import { DislikeCommentCommand } from '../../application/commands/dislike-comment/dislike-comment.command';
import { RemoveLikeCommand } from '../../application/commands/remove-like/remove-like.command';
import { GetCommentsQuery } from '../../application/queries/get-comments/get-comments.query';
import { GetCommentsCountQuery } from '../../application/queries/get-comments-count/get-comments-count.query';
import { GetCommentLikesQuery } from '../../application/queries/get-comment-likes/get-comment-likes.query';

@ApiTags('comments')
@Controller('')
@Throttle({ default: { limit: 60, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class CommentController {
  // Logger removed - not used

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('videos/:videoId/comments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add comment to video' })
  async addComment(
    @Param('videoId') videoId: string,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      // Business logic moved to Handler per CODING_STANDARDS.md
      const command = new CreateCommentCommand(
        videoId,
        user.userId,
        dto.content,
        dto.parentId,
      );
      const commentId = await this.commandBus.execute(command);

      return {
        id: commentId,
        message: 'Comment added successfully',
      };
    } catch (error: any) {
      throw new HttpException(
        'Failed to add comment',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('videos/:videoId/comments')
  @ApiOperation({ summary: 'Get comments for video' })
  async getComments(
    @Param('videoId') videoId: string,
    @Query('limit') limit: string = '50',
    @Query('offset') offset: string = '0',
  ) {
    try {
      // CQRS Pattern: Use QueryBus
      const query = new GetCommentsQuery(
        videoId,
        parseInt(limit, 10),
        parseInt(offset, 10),
      );
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        'Failed to fetch comments',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('videos/:videoId/comments/count')
  @ApiOperation({ summary: 'Get comments count for video' })
  async getCommentsCount(@Param('videoId') videoId: string) {
    try {
      const query = new GetCommentsCountQuery(undefined, videoId);
      const count = await this.queryBus.execute(query);
      return { count };
    } catch (error: any) {
      throw new HttpException(
        'Failed to fetch comments count',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete('videos/:videoId/comments/:commentId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete comment' })
  async deleteComment(
    @Param('commentId') commentId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      // Business logic moved to Handler per CODING_STANDARDS.md
      const command = new DeleteCommentCommand(commentId, user.userId);
      await this.commandBus.execute(command);

      return { message: 'Comment deleted successfully' };
    } catch (error: any) {
      // Handler throws NotFoundException or UnauthorizedException
      if (error.status === HttpStatus.NOT_FOUND || error.status === HttpStatus.UNAUTHORIZED) {
        throw error;
      }
      throw new HttpException(
        'Failed to delete comment',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('videos/:videoId/comments/:commentId/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Like a comment' })
  async likeComment(
    @Param('commentId') commentId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      const command = new LikeCommentCommand(commentId, user.userId);
      await this.commandBus.execute(command);
      return { message: 'Comment liked successfully' };
    } catch (error: any) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(
        'Failed to like comment',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('videos/:videoId/comments/:commentId/dislike')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dislike a comment' })
  async dislikeComment(
    @Param('commentId') commentId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      const command = new DislikeCommentCommand(commentId, user.userId);
      await this.commandBus.execute(command);
      return { message: 'Comment disliked successfully' };
    } catch (error: any) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(
        'Failed to dislike comment',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete('videos/:videoId/comments/:commentId/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove like/dislike from comment' })
  async removeLike(
    @Param('commentId') commentId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      const command = new RemoveLikeCommand(commentId, user.userId);
      await this.commandBus.execute(command);
      return { message: 'Like/dislike removed successfully' };
    } catch (error: any) {
      throw new HttpException(
        'Failed to remove like/dislike',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('videos/:videoId/comments/:commentId/likes')
  @ApiOperation({ summary: 'Get like/dislike counts for comment' })
  async getCommentLikes(
    @Param('commentId') commentId: string,
    @CurrentUser() user?: CurrentUserData,
  ) {
    try {
      const query = new GetCommentLikesQuery(commentId, user?.userId);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        'Failed to fetch comment likes',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
