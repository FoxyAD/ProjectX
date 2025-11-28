/**
 * Get Creator Analytics Handler
 * 
 * Application: CQRS Query Handler for creator analytics
 * - Total views, likes, comments, videos
 * - Views over time (last 30 days)
 * - Top performing videos
 * 
 * Security: Uses JwtAuthGuard in controller (SECURITY_PLAN.md)
 * Architecture: Follows CQRS pattern (CODING_STANDARDS.md)
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetCreatorAnalyticsQuery } from './get-creator-analytics.query';

@QueryHandler(GetCreatorAnalyticsQuery)
export class GetCreatorAnalyticsHandler implements IQueryHandler<GetCreatorAnalyticsQuery> {
  private readonly logger = new Logger(GetCreatorAnalyticsHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetCreatorAnalyticsQuery) {
    const { userId } = query;

    try {
      this.logger.log(`Getting analytics for user ${userId}`);

      // Get total stats
      const totalStats = await this.dataSource.query(
        `
        SELECT 
          COUNT(*) as "totalVideos",
          COALESCE(SUM("viewsCount"), 0) as "totalViews",
          COALESCE(
            (SELECT COUNT(*) FROM video_likes vl 
             INNER JOIN videos v ON vl.video_id = v.id 
             WHERE v."uploadedBy" = $1 AND vl.is_like = true),
            0
          ) as "totalLikes",
          COALESCE(
            (SELECT COUNT(*) FROM comments c
             INNER JOIN videos v ON c."videoId" = v.id
             WHERE v."uploadedBy" = $1),
            0
          ) as "totalComments"
        FROM videos
        WHERE "uploadedBy" = $1
        `,
        [userId]
      );

      // Get views over time (last 30 days)
      const viewsOverTime = await this.dataSource.query(
        `
        SELECT 
          DATE("createdAt") as date,
          SUM("viewsCount") as views
        FROM videos
        WHERE "uploadedBy" = $1
        AND "createdAt" >= NOW() - INTERVAL '30 days'
        GROUP BY DATE("createdAt")
        ORDER BY date ASC
        `,
        [userId]
      );

      // Get top 5 videos
      const topVideos = await this.dataSource.query(
        `
        SELECT 
          id,
          title,
          "viewsCount" as views,
          COALESCE(
            (SELECT COUNT(*) FROM video_likes WHERE video_id = v.id AND is_like = true),
            0
          ) as likes
        FROM videos v
        WHERE "uploadedBy" = $1
        ORDER BY "viewsCount" DESC
        LIMIT 5
        `,
        [userId]
      );

      const stats = totalStats[0] || {
        totalVideos: 0,
        totalViews: 0,
        totalLikes: 0,
        totalComments: 0,
      };

      this.logger.log(`Analytics retrieved for user ${userId}: ${stats.totalVideos} videos, ${stats.totalViews} views`);

      return {
        totalVideos: parseInt(stats.totalVideos) || 0,
        totalViews: parseInt(stats.totalViews) || 0,
        totalLikes: parseInt(stats.totalLikes) || 0,
        totalComments: parseInt(stats.totalComments) || 0,
        viewsOverTime: viewsOverTime.map((row: any) => ({
          date: row.date,
          views: parseInt(row.views) || 0,
        })),
        topVideos: topVideos.map((row: any) => ({
          id: row.id,
          title: row.title,
          views: parseInt(row.views) || 0,
          likes: parseInt(row.likes) || 0,
        })),
      };
    } catch (error: any) {
      this.logger.error(`Failed to get analytics for user ${userId}`, error);
      throw error;
    }
  }
}
