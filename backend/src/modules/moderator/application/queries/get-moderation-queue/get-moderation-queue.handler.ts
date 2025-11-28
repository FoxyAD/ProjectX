/**
 * Get Moderation Queue Handler
 * 
 * Application: CQRS Query Handler for moderation queue
 * Returns videos pending approval and flagged content
 * 
 * Security: MODERATOR role required (SECURITY_PLAN.md)
 * Architecture: Follows CQRS pattern (CODING_STANDARDS.md)
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetModerationQueueQuery } from './get-moderation-queue.query';

@QueryHandler(GetModerationQueueQuery)
export class GetModerationQueueHandler implements IQueryHandler<GetModerationQueueQuery> {
  private readonly logger = new Logger(GetModerationQueueHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetModerationQueueQuery) {
    const { limit, offset } = query;

    try {
      this.logger.log(`Getting moderation queue (limit: ${limit}, offset: ${offset})`);

      // Get videos pending approval
      const pendingVideos = await this.dataSource.query(
        `
        SELECT 
          v.id,
          v.title,
          v.description,
          v.status,
          v.thumbnail_url as "thumbnailUrl",
          v.duration,
          v.uploaded_by as "uploadedBy",
          v.created_at as "createdAt",
          u.username as "uploaderUsername",
          u.display_name as "uploaderDisplayName"
        FROM videos v
        LEFT JOIN users u ON v.uploaded_by = u.id
        WHERE v.status = 'processing'
        ORDER BY v.created_at ASC
        LIMIT $1 OFFSET $2
        `,
        [limit, offset]
      );

      this.logger.log(`Retrieved ${pendingVideos.length} pending videos for moderation`);

      return {
        items: pendingVideos.map((v: any) => ({
          ...v,
          type: 'video',
        })),
        total: pendingVideos.length,
      };
    } catch (error: any) {
      this.logger.error('Failed to get moderation queue', error);
      throw error;
    }
  }
}
