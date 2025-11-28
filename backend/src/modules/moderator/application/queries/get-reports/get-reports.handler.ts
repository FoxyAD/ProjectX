/**
 * Get Reports Handler
 * 
 * Application: CQRS Query Handler for user reports
 * Returns reports filtered by status (pending, resolved, dismissed)
 * 
 * Security: MODERATOR role required (SECURITY_PLAN.md)
 * Architecture: Follows CQRS pattern (CODING_STANDARDS.md)
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetReportsQuery } from './get-reports.query';

@QueryHandler(GetReportsQuery)
export class GetReportsHandler implements IQueryHandler<GetReportsQuery> {
  private readonly logger = new Logger(GetReportsHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(query: GetReportsQuery) {
    const { status, limit, offset } = query;

    try {
      this.logger.log(`Getting reports with status: ${status} (limit: ${limit}, offset: ${offset})`);

      // Get user reports
      const reports = await this.dataSource.query(
        `
        SELECT 
          r.id,
          r.reason,
          r.description,
          r.status,
          r.reported_user_id as "reportedUserId",
          r.reported_video_id as "reportedVideoId",
          r.reported_comment_id as "reportedCommentId",
          r.created_at as "createdAt",
          reporter.username as "reporterUsername",
          reporter.display_name as "reporterDisplayName",
          reported_user.username as "reportedUsername",
          v.title as "videoTitle"
        FROM user_reports r
        LEFT JOIN users reporter ON r.reporter_id = reporter.id
        LEFT JOIN users reported_user ON r.reported_user_id = reported_user.id
        LEFT JOIN videos v ON r.reported_video_id = v.id
        WHERE r.status = $1
        ORDER BY r.created_at DESC
        LIMIT $2 OFFSET $3
        `,
        [status, limit, offset]
      );

      this.logger.log(`Retrieved ${reports.length} reports with status ${status}`);

      return {
        items: reports,
        total: reports.length,
      };
    } catch (error: any) {
      this.logger.error(`Failed to get reports with status ${status}`, error);
      throw error;
    }
  }
}
