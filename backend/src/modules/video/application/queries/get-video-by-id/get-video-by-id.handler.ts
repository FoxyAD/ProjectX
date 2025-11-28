/**
 * Get Video By ID Query Handler
 * 
 * CQRS: Read-only handler
 * - Uses repository for read
 * - No domain logic
 * - Returns DTO
 * 
 * Reference: ADR-011 - CQRS, Read Side optimization
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { NotFoundException, Inject, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { GetVideoByIdQuery } from './get-video-by-id.query';
import { VideoDto } from './video.dto';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../domain/repositories/video.repository.interface';
import { VideoId } from '../../../domain/value-objects/video-id.vo';

@QueryHandler(GetVideoByIdQuery)
export class GetVideoByIdHandler
  implements IQueryHandler<GetVideoByIdQuery, VideoDto>
{
  private readonly logger = new Logger(GetVideoByIdHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY) private readonly videoRepository: IVideoRepository,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetVideoByIdQuery): Promise<VideoDto> {
    try {
      const videoId = VideoId.fromString(query.videoId);
      const video = await this.videoRepository.findById(videoId);

      if (!video) {
        this.logger.warn(`Video not found: ${query.videoId}`);
        throw new NotFoundException(`Video with ID ${query.videoId} not found`);
      }

      this.logger.log(`Retrieved video: ${query.videoId}`);

      // Map domain entity to DTO
      const dto = new VideoDto();
      dto.id = video.id.value;
      dto.title = video.title.value;
      dto.description = video.description;
      dto.status = video.status.value;
      dto.duration = video.duration;
      dto.resolution = video.resolution ? video.resolution.getValue() : undefined;
      dto.hlsUrl = video.hlsUrl;
      dto.thumbnailUrl = video.thumbnailUrl;
      dto.viewsCount = video.viewsCount;
      dto.uploadedBy = video.uploadedBy;
      dto.createdAt = video.createdAt;
      dto.updatedAt = video.updatedAt;

      // Fetch tags for this video (Phase 5.2)
      try {
        const tagsResult = await this.dataSource.query(
          `SELECT t.id, t.name, t.slug 
           FROM tags t 
           INNER JOIN video_tags vt ON t.id = vt."tagId" 
           WHERE vt."videoId" = $1`,
          [query.videoId]
        );
        dto.tags = tagsResult || [];
      } catch (err) {
        this.logger.warn('Could not fetch tags', err);
        dto.tags = [];
      }

      // Fetch creator info
      try {
        this.logger.log(`Fetching creator for uploadedBy: ${video.uploadedBy}`);
        const creatorResult = await this.dataSource.query(
          `SELECT id, email, SPLIT_PART(email, '@', 1) as username FROM users WHERE id = $1`,
          [video.uploadedBy]
        );
        this.logger.log(`Creator query result: ${JSON.stringify(creatorResult)}`);
        if (creatorResult && creatorResult.length > 0) {
          dto.creator = creatorResult[0].username || 'Unknown';
          this.logger.log(`Creator set to: ${dto.creator}`);
        } else {
          dto.creator = 'Unknown';
          this.logger.warn('No creator found in result');
        }
      } catch (err) {
        this.logger.error('Could not fetch creator info', err);
        dto.creator = 'Unknown';
      }

      // Fetch likes count
      try {
        const likesResult = await this.dataSource.query(
          'SELECT COUNT(*) as count FROM video_likes WHERE video_id = $1 AND is_like = true',
          [query.videoId]
        );
        dto.likesCount = parseInt(likesResult[0]?.count || '0');
      } catch (err) {
        this.logger.warn('Could not fetch likes count', err);
        dto.likesCount = 0;
      }

      // Check user-specific interaction status (if authenticated)
      if (query.userId) {
        try {
          // Check if user has liked this video
          const likeResult = await this.dataSource.query(
            'SELECT COUNT(*) as count FROM video_likes WHERE user_id = $1 AND video_id = $2 AND is_like = true',
            [query.userId, query.videoId]
          );
          dto.userHasLiked = parseInt(likeResult[0]?.count || '0') > 0;

          // Check if user has favorited this video
          const favoriteResult = await this.dataSource.query(
            'SELECT COUNT(*) as count FROM favorites WHERE user_id = $1 AND video_id = $2',
            [query.userId, query.videoId]
          );
          dto.userHasFavorited = parseInt(favoriteResult[0]?.count || '0') > 0;
        } catch (err) {
          // If tables don't exist yet, set to false
          this.logger.warn('Could not check like/favorite status', err);
          dto.userHasLiked = false;
          dto.userHasFavorited = false;
        }
      } else {
        // Guest user
        dto.userHasLiked = false;
        dto.userHasFavorited = false;
      }

      return dto;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to get video ${query.videoId}`, error);
      throw error;
    }
  }
}
