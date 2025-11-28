/**
 * Get My Videos Comments Handler
 * 
 * Application: CQRS Query Handler for retrieving comments on creator's videos
 * - Gets all comments made on videos uploaded by the current user
 * - Useful for creator comment moderation
 * 
 * Security: Uses JwtAuthGuard in controller (SECURITY_PLAN.md)
 * Architecture: Follows CQRS pattern (CODING_STANDARDS.md)
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetMyVideosCommentsQuery } from './get-my-videos-comments.query';

@QueryHandler(GetMyVideosCommentsQuery)
export class GetMyVideosCommentsHandler implements IQueryHandler<GetMyVideosCommentsQuery> {
  private readonly logger = new Logger(GetMyVideosCommentsHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetMyVideosCommentsQuery) {
    const { userId, limit, offset } = query;

    try {
      this.logger.log(`Getting comments for user ${userId}'s videos (limit: ${limit}, offset: ${offset})`);

      // Get all comments on videos uploaded by this user
      // Using parameterized query for SQL injection prevention (SECURITY_PLAN.md)
      const comments = await this.dataSource.query(
        `
        SELECT 
          c.id,
          c.content,
          c."createdAt",
          c."videoId",
          c."userId",
          v.title as "videoTitle",
          u.username as "commenterUsername",
          u.display_name as "commenterDisplayName",
          u.avatar as "commenterAvatar"
        FROM comments c
        INNER JOIN videos v ON c."videoId" = v.id
        LEFT JOIN users u ON c."userId" = u.id
        WHERE v."uploadedBy" = $1
        ORDER BY c."createdAt" DESC
        LIMIT $2 OFFSET $3
        `,
        [userId, limit, offset]
      );

      // Get total count
      const countResult = await this.dataSource.query(
        `
        SELECT COUNT(*) as total
        FROM comments c
        INNER JOIN videos v ON c."videoId" = v.id
        WHERE v."uploadedBy" = $1
        `,
        [userId]
      );

      const total = parseInt(countResult[0]?.total || '0');

      this.logger.log(`Retrieved ${comments.length} comments for user ${userId}'s videos (${total} total)`);

      return {
        items: comments,
        total,
        limit,
        offset,
      };
    } catch (error: any) {
      this.logger.error(`Failed to get comments for user ${userId}'s videos`, error);
      throw error;
    }
  }
}
