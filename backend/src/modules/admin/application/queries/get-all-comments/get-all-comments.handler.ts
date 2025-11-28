/**
 * Get All Comments Handler
 * 
 * Application: CQRS Query Handler for admin comments list with full details
 * 
 * Security: ADMIN role required (SECURITY_PLAN.md)
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetAllCommentsQuery } from './get-all-comments.query';

@QueryHandler(GetAllCommentsQuery)
export class GetAllCommentsHandler implements IQueryHandler<GetAllCommentsQuery> {
  private readonly logger = new Logger(GetAllCommentsHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetAllCommentsQuery) {
    const { limit, offset } = query;

    try {
      this.logger.log(`Admin getting all comments (limit: ${limit}, offset: ${offset})`);

      // Get comments with user and video info
      const comments = await this.dataSource.query(
        `
        SELECT 
          c.id,
          c.content,
          c."userId",
          c."videoId",
          c."parentId",
          c."createdAt",
          c."updatedAt",
          u.username as "userUsername",
          u.email as "userEmail",
          v.title as "videoTitle"
        FROM comments c
        LEFT JOIN users u ON c."userId" = u.id
        LEFT JOIN videos v ON c."videoId" = v.id
        ORDER BY c."createdAt" DESC
        LIMIT $1 OFFSET $2
        `,
        [limit, offset]
      );

      // Get total count
      const totalResult = await this.dataSource.query(
        'SELECT COUNT(*) as total FROM comments'
      );

      const total = parseInt(totalResult[0]?.total || '0');

      this.logger.log(`Retrieved ${comments.length} comments for admin (${total} total)`);

      return {
        comments,
        total,
        limit,
        offset,
      };
    } catch (error) {
      this.logger.error('Failed to get all comments for admin', error);
      throw error;
    }
  }
}
