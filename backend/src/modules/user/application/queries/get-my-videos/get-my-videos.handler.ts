/**
 * Get My Videos Handler
 * 
 * Application: CQRS Query Handler for retrieving current user's uploaded videos
 * 
 * Security: Uses JwtAuthGuard in controller (SECURITY_PLAN.md)
 * Architecture: Follows CQRS pattern (CODING_STANDARDS.md)
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetMyVideosQuery } from './get-my-videos.query';

@QueryHandler(GetMyVideosQuery)
export class GetMyVideosHandler implements IQueryHandler<GetMyVideosQuery> {
  private readonly logger = new Logger(GetMyVideosHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetMyVideosQuery) {
    const { userId, limit, offset } = query;

    try {
      this.logger.log(`Getting videos for user ${userId} (limit: ${limit}, offset: ${offset})`);

      // Query videos uploaded by this user with creator info
      // Using parameterized query for SQL injection prevention (SECURITY_PLAN.md)
      const videos = await this.dataSource.query(
        `
        SELECT 
          v.id,
          v.title,
          v.description,
          v.status,
          v.duration,
          v."hlsUrl",
          v."thumbnailUrl",
          v."contentRating",
          v."nsfwScore",
          v."viewsCount",
          v."createdAt",
          v."updatedAt",
          COALESCE(SPLIT_PART(u.email, '@', 1), 'Unknown') as creator,
          COALESCE(
            (SELECT COUNT(*) FROM video_likes WHERE video_id = v.id AND is_like = true),
            0
          ) as "likesCount",
          COALESCE(
            (SELECT COUNT(*) FROM video_likes WHERE video_id = v.id AND is_like = false),
            0
          ) as "dislikesCount"
        FROM videos v
        LEFT JOIN users u ON v."uploadedBy" = u.id
        WHERE v."uploadedBy" = $1
        ORDER BY v."createdAt" DESC
        LIMIT $2 OFFSET $3
        `,
        [userId, limit, offset]
      );

      this.logger.log(`Retrieved ${videos.length} videos for user ${userId}`);

      return videos;
    } catch (error: any) {
      this.logger.error(`Failed to get videos for user ${userId}`, error);
      throw error;
    }
  }
}
