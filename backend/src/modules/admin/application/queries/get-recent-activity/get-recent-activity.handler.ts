/**
 * Get Recent Activity Handler
 * 
 * Aggregates recent activity from multiple tables
 * Returns a unified activity feed for admin dashboard
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetRecentActivityQuery } from './get-recent-activity.query';

interface Activity {
  id: string;
  type: 'video_upload' | 'user_created' | 'category_created' | 'tag_created' | 'comment_created';
  description: string;
  user: string;
  timestamp: string;
}

@QueryHandler(GetRecentActivityQuery)
export class GetRecentActivityHandler implements IQueryHandler<GetRecentActivityQuery> {
  private readonly logger = new Logger(GetRecentActivityHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetRecentActivityQuery): Promise<Activity[]> {
    try {
      // AUDIT LOGGING: WHO + WHAT + WHEN (SECURITY_PLAN.md line 103-107)
      this.logger.log(`Admin action: Fetching recent activity (limit: ${query.limit})`);

      // Fetch recent videos
      const recentVideos = await this.dataSource.query(`
        SELECT 
          v.id,
          'video_upload' as type,
          v.title,
          u.email as user_email,
          v."createdAt" as created_at
        FROM videos v
        LEFT JOIN users u ON v."uploadedBy" = u.id
        ORDER BY v."createdAt" DESC
        LIMIT 5
      `);

      // Fetch recent users
      const recentUsers = await this.dataSource.query(`
        SELECT 
          id,
          'user_created' as type,
          email as user_email,
          created_at
        FROM users
        ORDER BY created_at DESC
        LIMIT 5
      `);

      // Fetch recent categories
      const recentCategories = await this.dataSource.query(`
        SELECT 
          id,
          'category_created' as type,
          name,
          created_at
        FROM categories
        ORDER BY created_at DESC
        LIMIT 3
      `);

      // Fetch recent tags
      const recentTags = await this.dataSource.query(`
        SELECT 
          id,
          'tag_created' as type,
          name,
          created_at
        FROM tags
        ORDER BY created_at DESC
        LIMIT 3
      `);

      // Fetch recent comments
      const recentComments = await this.dataSource.query(`
        SELECT 
          c.id,
          'comment_created' as type,
          u.email as user_email,
          v.title as video_title,
          c."createdAt" as created_at
        FROM comments c
        LEFT JOIN users u ON c."userId" = u.id
        LEFT JOIN videos v ON c."videoId" = v.id
        ORDER BY c."createdAt" DESC
        LIMIT 5
      `);

      // Combine and format activities
      const activities: Activity[] = [];

      // Add video uploads
      recentVideos.forEach((v: any) => {
        activities.push({
          id: v.id,
          type: 'video_upload',
          description: `New video uploaded: "${v.title}"`,
          user: v.user_email || 'Unknown',
          timestamp: v.created_at,
        });
      });

      // Add new users
      recentUsers.forEach((u: any) => {
        activities.push({
          id: u.id,
          type: 'user_created',
          description: `New user registered: ${u.user_email}`,
          user: 'system',
          timestamp: u.created_at,
        });
      });

      // Add categories
      recentCategories.forEach((c: any) => {
        activities.push({
          id: c.id,
          type: 'category_created',
          description: `Created category: "${c.name}"`,
          user: 'admin',
          timestamp: c.created_at,
        });
      });

      // Add tags
      recentTags.forEach((t: any) => {
        activities.push({
          id: t.id,
          type: 'tag_created',
          description: `Created tag: "${t.name}"`,
          user: 'admin',
          timestamp: t.created_at,
        });
      });

      // Add comments
      recentComments.forEach((c: any) => {
        activities.push({
          id: c.id,
          type: 'comment_created',
          description: `New comment on "${c.video_title || 'Unknown video'}"`,
          user: c.user_email || 'Unknown',
          timestamp: c.created_at,
        });
      });

      // Sort by timestamp DESC and limit
      activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      const limitedActivities = activities.slice(0, query.limit);

      this.logger.log(`Retrieved ${limitedActivities.length} recent activities`);
      return limitedActivities;

    } catch (error: any) {
      // SECURITY_PLAN.md line 104: Log failed requests
      this.logger.error(`Failed to get recent activity: ${error.message}`, error.stack);
      // CODING_STANDARDS.md: Throw exceptions instead of returning empty arrays
      throw new Error(`Failed to fetch recent activity: ${error.message}`);
    }
  }
}
