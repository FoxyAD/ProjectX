/**
 * Video Controller
 * 
 * Presentation Layer: HTTP endpoints for video operations
 * - POST /videos - Create video
 * - GET /videos/:id - Get video by ID
 * - GET /videos - List ready videos
 * 
 * Reference: INDEX.md Section 6 - Controllers (thin layer, delegates to CQRS)
 */

import { 
  Controller, 
  Get, 
  Post, 
  Put,
  Delete,
  Param, 
  Body, 
  Query, 
  UseGuards,
  HttpException,
  HttpStatus,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { QueryBus, CommandBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CreatorGuard } from '../../../../user/infrastructure/auth/creator.guard';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { CreateVideoDto } from '../dto/create-video.dto';
import { UpdateVideoDto } from '../dto/update-video.dto';
import { TriggerTranscodeDto } from '../dto/trigger-transcode.dto';
import { CreateVideoCommand } from '../../../application/commands/create-video/create-video.command';
import { UpdateVideoCommand } from '../../../application/commands/update-video/update-video.command';
import { GetVideoByIdQuery } from '../../../application/queries/get-video-by-id/get-video-by-id.query';
import { SearchVideosQuery } from '../../../application/queries/search-videos.query';
import { GetRelatedVideosQuery } from '../../../application/queries/get-related-videos/get-related-videos.query';
import { GetRelatedVideosDto } from '../dto/get-related-videos.dto';
import { DeleteVideoCommand } from '../../../application/commands/delete-video/delete-video.command';
import { GetCategoryBySlugQuery } from '../../../../category/application/queries/get-category-by-slug/get-category-by-slug.query';

@ApiTags('videos')
@Controller('videos')
@Throttle({ default: { limit: 100, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class VideoController {
  private readonly logger = new Logger(VideoController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, CreatorGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new video' })
  @ApiResponse({ status: 201, description: 'Video created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createVideo(
    @Body() dto: CreateVideoDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    const command = new CreateVideoCommand(
      dto.title,
      dto.description,
      user.userId,
    );

    const videoId = await this.commandBus.execute(command);

    return {
      id: videoId,
      message: 'Video created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List and filter videos' })
  @ApiResponse({ status: 200, description: 'List of videos with filtering' })
  async listVideos(
    @Query('limit') limit: string = '20',
    @Query('offset') offset: string = '0',
    @Query('page') page?: string,
    @Query('search') searchTerm?: string,
    @Query('categoryId') categoryId?: string,
    @Query('category') categorySlug?: string, // Support category slug from frontend
    @Query('resolution') resolution?: string,
    @Query('minDuration') minDuration?: string,
    @Query('maxDuration') maxDuration?: string,
    @Query('uploadedAfter') uploadedAfter?: string,
    @Query('sortBy') sortBy?: 'views' | 'date' | 'title',
    @Query('sort') sort?: string, // Frontend sends 'sort' instead of 'sortBy'
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ) {
    const limitNum = Math.min(parseInt(limit, 10) || 20, 100);
    const pageNum = page ? parseInt(page, 10) : undefined;
    const offsetNum = pageNum ? (pageNum - 1) * limitNum : (parseInt(offset, 10) || 0);

    // Parse duration filters
    const minDurationNum = minDuration ? parseInt(minDuration, 10) : undefined;
    const maxDurationNum = maxDuration ? parseInt(maxDuration, 10) : undefined;

    // Parse date filter
    const uploadedAfterDate = uploadedAfter ? new Date(uploadedAfter) : undefined;

    // Resolve category slug to ID if provided
    let resolvedCategoryId = categoryId;
    if (!resolvedCategoryId && categorySlug) {
      try {
        const category = await this.queryBus.execute(new GetCategoryBySlugQuery(categorySlug));
        resolvedCategoryId = category.id;
        this.logger.log(`Resolved category slug '${categorySlug}' to ID: ${resolvedCategoryId}`);
      } catch (error) {
        this.logger.warn(`Category slug '${categorySlug}' not found`);
        // Return empty result if category not found
        return { videos: [], total: 0, page: 1, limit: limitNum, totalPages: 0 };
      }
    }

    // Map frontend 'sort' param to sortBy
    let resolvedSortBy = sortBy;
    if (!resolvedSortBy && sort) {
      const sortMap: Record<string, 'views' | 'date' | 'title'> = {
        'latest': 'date',
        'popular': 'views',
        'trending': 'views',
        'top-rated': 'views',
        'views': 'views',
        'date': 'date',
        'title': 'title',
      };
      resolvedSortBy = sortMap[sort] || 'date';
    }

    // CQRS Pattern: Use QueryBus with all filtering parameters
    const query = new SearchVideosQuery(
      searchTerm,
      resolvedCategoryId,
      undefined, // tagIds (not used in basic filtering)
      'ready', // Only show ready videos
      resolution,
      minDurationNum,
      maxDurationNum,
      uploadedAfterDate,
      resolvedSortBy,
      sortOrder,
      Math.floor(offsetNum / limitNum) + 1, // page
      limitNum, // limit
    );
    
    const result = await this.queryBus.execute(query);
    
    // Return full result with pagination info for frontend
    return result;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get video by ID with user interaction status' })
  @ApiResponse({ status: 200, description: 'Video found' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async getVideoById(
    @Param('id') id: string,
    @Req() req: any, // Request object to get userId if authenticated
  ) {
    try {
      // Extract userId from request (if authenticated)
      const userId = req.user?.userId || undefined;
      
      const query = new GetVideoByIdQuery(id, userId);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Video not found',
        error.status || HttpStatus.NOT_FOUND,
      );
    }
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update video metadata' })
  @ApiResponse({ status: 200, description: 'Video updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - not video owner' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async updateVideo(
    @Param('id') id: string,
    @Body() dto: UpdateVideoDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      const command = new UpdateVideoCommand(
        id,
        user.userId,
        dto.title,
        dto.description,
        dto.categoryId,
      );

      await this.commandBus.execute(command);

      return { 
        message: 'Video updated successfully',
        videoId: id,
      };
    } catch (error: any) {
      if (error.status === HttpStatus.FORBIDDEN) {
        throw new HttpException(error.message, HttpStatus.FORBIDDEN);
      }
      if (error.status === HttpStatus.NOT_FOUND) {
        throw new HttpException('Video not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        'Failed to update video',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id/related')
  @ApiOperation({ summary: 'Get related videos' })
  @ApiResponse({ status: 200, description: 'Related videos found' })
  async getRelatedVideos(
    @Param('id') id: string,
    @Query() dto: GetRelatedVideosDto,
  ) {
    try {
      // SECURITY_PLAN.md line 81-83: Input validation with DTOs
      const query = new GetRelatedVideosQuery(id, dto.limit || 12);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to fetch related videos',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete video' })
  @ApiResponse({ status: 200, description: 'Video deleted' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async deleteVideo(@Param('id') id: string) {
    try {
      // Business logic moved to Handler per CODING_STANDARDS.md
      await this.commandBus.execute(new DeleteVideoCommand(id));
      return { message: 'Video deleted successfully' };
    } catch (error: any) {
      if (error.message?.includes('not found')) {
        throw new HttpException('Video not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        'Failed to delete video',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post(':id/transcode')
  @ApiOperation({ summary: 'Manually trigger transcode for video' })
  @ApiResponse({ status: 200, description: 'Transcode job created' })
  async triggerTranscode(
    @Param('id') id: string,
    @Body() dto: TriggerTranscodeDto,
  ) {
    const { CreateTranscodeJobCommand } = await import('../../../../transcoder/application/commands/create-transcode-job/create-transcode-job.command');
    const filePath = dto.filePath || `./storage/uploads/${id}.mp4`;
    const outputDir = `./storage/transcoded/${id}`;
    const command = new CreateTranscodeJobCommand(id, filePath, outputDir);
    const jobId = await this.commandBus.execute(command);
    return { message: 'Transcode job created', jobId, filePath };
  }

  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Like video' })
  @ApiResponse({ status: 200, description: 'Video liked' })
  async likeVideo(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    // REFACTORED: Use Command Handler (CQRS pattern)
    const { LikeVideoCommand } = await import('../../../application/commands/like-video/like-video.command');
    await this.commandBus.execute(new LikeVideoCommand(user.userId, id));
    
    return { 
      message: 'Video liked successfully',
      videoId: id,
      userId: user.userId,
    };
  }

  @Post(':id/dislike')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dislike video' })
  @ApiResponse({ status: 200, description: 'Video disliked' })
  async dislikeVideo(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    // REFACTORED: Use Command Handler (CQRS pattern)
    const { DislikeVideoCommand } = await import('../../../application/commands/dislike-video/dislike-video.command');
    await this.commandBus.execute(new DislikeVideoCommand(user.userId, id));
    
    return { 
      message: 'Video disliked successfully',
      videoId: id,
      userId: user.userId,
    };
  }

  @Delete(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove like from video' })
  async removeLike(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    // REFACTORED: Use Command Handler (CQRS pattern)
    const { RemoveLikeCommand } = await import('../../../application/commands/remove-like/remove-like.command');
    await this.commandBus.execute(new RemoveLikeCommand(user.userId, id));
    
    return { 
      message: 'Like removed successfully',
      videoId: id,
    };
  }

  @Post(':id/view')
  @ApiOperation({ summary: 'Track video view (works for guests too)' })
  @ApiResponse({ status: 200, description: 'View tracked' })
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 views per minute per IP
  async trackView(@Param('id') id: string) {
    try {
      // Increment views directly in repository (no auth required)
      const { IncrementViewsCommand } = await import('../../../application/commands/increment-views/increment-views.command');
      await this.commandBus.execute(new IncrementViewsCommand(id));
      
      return { 
        message: 'View tracked successfully',
        videoId: id,
      };
    } catch (error: any) {
      // Silent fail - view tracking is not critical
      return { 
        message: 'View tracking skipped',
        videoId: id,
      };
    }
  }
}
