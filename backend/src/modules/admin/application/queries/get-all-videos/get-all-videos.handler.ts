/**
 * Get All Videos Handler
 * 
 * Application: CQRS Query Handler for admin video list with full details
 * 
 * Security: ADMIN role required (SECURITY_PLAN.md)
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetAllVideosQuery } from './get-all-videos.query';

@QueryHandler(GetAllVideosQuery)
export class GetAllVideosHandler implements IQueryHandler<GetAllVideosQuery> {
  private readonly logger = new Logger(GetAllVideosHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetAllVideosQuery) {
    const { limit, offset, status } = query;

    try {
      this.logger.log(`Admin getting all videos (limit: ${limit}, offset: ${offset}, status: ${status || 'all'})`);

      // Get videos with uploader info and stats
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
          u.username as "uploaderUsername",
          u.display_name as "uploaderDisplayName",
          c.name as "categoryName",
          COALESCE(
            (SELECT COUNT(*) FROM video_likes WHERE video_id = v.id AND is_like = true),
            0
          ) as "likesCount",
          COALESCE(
            (SELECT COUNT(*) FROM video_likes WHERE video_id = v.id AND is_like = false),
            0
          ) as "dislikesCount",
          COALESCE(
            (SELECT COUNT(*) FROM comments WHERE "videoId" = v.id),
            0
          ) as "commentsCount"
        FROM videos v
        LEFT JOIN users u ON v."uploadedBy" = u.id
        LEFT JOIN video_categories vc ON v.id = vc."videoId"
        LEFT JOIN categories c ON vc."categoryId" = c.id
        ${status ? 'WHERE v.status = $3' : ''}
        ORDER BY v."createdAt" DESC
        LIMIT $1 OFFSET $2
        `,
        status ? [limit, offset, status] : [limit, offset]
      );

      // Get total count
      const totalResult = await this.dataSource.query(
        'SELECT COUNT(*) as total FROM videos'
      );

      const total = parseInt(totalResult[0]?.total || '0');

      this.logger.log(`Retrieved ${videos.length} videos for admin (${total} total)`);

      return {
        videos,
        total,
        limit,
        offset,
      };
    } catch (error: any) {
      this.logger.error('Failed to get all videos for admin', error);
      throw error;
    }
  }
}
