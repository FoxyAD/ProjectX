/**
 * Get Comments Handler
 * 
 * Business Logic: Retrieve comments for video
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetCommentsQuery } from './get-comments.query';
import { CommentEntity } from '../../../infrastructure/persistence/typeorm/comment.orm-entity';

@QueryHandler(GetCommentsQuery)
export class GetCommentsHandler implements IQueryHandler<GetCommentsQuery> {
  private readonly logger = new Logger(GetCommentsHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(query: GetCommentsQuery): Promise<any[]> {
    this.logger.log(`Fetching comments for video: ${query.videoId}`);

    const comments = await this.dataSource
      .getRepository(CommentEntity)
      .find({
        where: { videoId: query.videoId },
        order: { createdAt: 'DESC' },
        take: query.limit,
        skip: query.offset,
      });

    return comments.map((c: CommentEntity) => ({
      id: c.id,
      videoId: c.videoId,
      userId: c.userId,
      content: c.content,
      parentId: c.parentId,
      createdAt: c.createdAt,
    }));
  }
}
