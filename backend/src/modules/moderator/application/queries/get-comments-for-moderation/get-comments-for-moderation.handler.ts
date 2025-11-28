/**
 * Get Comments For Moderation Handler
 * CQRS Query Handler for moderator comment review
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetCommentsForModerationQuery } from './get-comments-for-moderation.query';
import { CommentEntity } from '../../../../comment/infrastructure/persistence/typeorm/comment.orm-entity';

@QueryHandler(GetCommentsForModerationQuery)
export class GetCommentsForModerationHandler implements IQueryHandler<GetCommentsForModerationQuery> {
  constructor(
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
  ) {}

  async execute(query: GetCommentsForModerationQuery): Promise<any> {
    const { status, limit, offset } = query;

    // Build query with filters
    const queryBuilder = this.commentRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.user', 'user')
      .leftJoinAndSelect('comment.video', 'video')
      .orderBy('comment.createdAt', 'DESC')
      .take(limit)
      .skip(offset);

    // Filter by status if not 'all'
    if (status && status !== 'all') {
      queryBuilder.where('comment.moderationStatus = :status', { status });
    }

    const [comments, total] = await queryBuilder.getManyAndCount();

    return {
      items: comments.map(comment => ({
        id: comment.id,
        content: comment.content,
        videoId: comment.videoId,
        videoTitle: comment.video?.title || 'Unknown',
        userId: comment.userId,
        username: comment.user?.email?.split('@')[0] || 'Unknown',
        userEmail: comment.user?.email || 'unknown@example.com',
        moderationStatus: comment.moderationStatus || 'pending',
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
      })),
      total,
      limit,
      offset,
    };
  }
}
