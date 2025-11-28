/**
 * Get Related Videos Handler
 * 
 * Returns videos related to the given video ID based on:
 * - Shared categories (highest priority)
 * - Shared tags
 * - Excludes the current video
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetRelatedVideosQuery } from './get-related-videos.query';

@QueryHandler(GetRelatedVideosQuery)
export class GetRelatedVideosHandler implements IQueryHandler<GetRelatedVideosQuery> {
  private readonly logger = new Logger(GetRelatedVideosHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetRelatedVideosQuery) {
    try {
      // AUDIT LOGGING: Track video relationship queries
      this.logger.log(`Fetching related videos for videoId: ${query.videoId}, limit: ${query.limit}`);

      // Get videos that share categories or tags with the current video
      const relatedVideos = await this.dataSource.query(`
        WITH current_video_categories AS (
          SELECT "categoryId"
          FROM video_categories
          WHERE "videoId" = $1
        ),
        current_video_tags AS (
          SELECT "tagId"
          FROM video_tags
          WHERE "videoId" = $1
        ),
        scored_videos AS (
          SELECT 
            v.id,
            v.title,
            v.description,
            v."thumbnailUrl",
            v."hlsUrl",
            v.duration,
            v."viewsCount",
            v."createdAt",
            u.username as "uploaderUsername",
            u.display_name as "uploaderDisplayName",
            -- Score based on shared categories (higher weight) and tags
            (
              (SELECT COUNT(*) FROM video_categories vc 
               WHERE vc."videoId" = v.id 
               AND vc."categoryId" IN (SELECT "categoryId" FROM current_video_categories)
              ) * 3 +
              (SELECT COUNT(*) FROM video_tags vt 
               WHERE vt."videoId" = v.id 
               AND vt."tagId" IN (SELECT "tagId" FROM current_video_tags)
              )
            ) as relevance_score
          FROM videos v
          LEFT JOIN users u ON v."uploadedBy" = u.id
          WHERE v.id != $1
            AND v.status = 'ready'
            AND (
              -- Has shared categories
              EXISTS (
                SELECT 1 FROM video_categories vc 
                WHERE vc."videoId" = v.id 
                AND vc."categoryId" IN (SELECT "categoryId" FROM current_video_categories)
              )
              OR
              -- Has shared tags
              EXISTS (
                SELECT 1 FROM video_tags vt 
                WHERE vt."videoId" = v.id 
                AND vt."tagId" IN (SELECT "tagId" FROM current_video_tags)
              )
            )
        )
        SELECT *
        FROM scored_videos
        WHERE relevance_score > 0
        ORDER BY relevance_score DESC, "viewsCount" DESC, "createdAt" DESC
        LIMIT $2
      `, [query.videoId, query.limit]);

      this.logger.log(`Found ${relatedVideos.length} related videos`);
      return relatedVideos;

    } catch (error: any) {
      this.logger.error(`Failed to get related videos for ${query.videoId}: ${error.message}`, error.stack);
      // Throw exception instead of returning empty array
      throw new Error(`Failed to fetch related videos: ${error.message}`);
    }
  }
}
