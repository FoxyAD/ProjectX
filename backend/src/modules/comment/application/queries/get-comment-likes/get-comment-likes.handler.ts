/**
 * Get Comment Likes Handler
 * 
 * Returns like/dislike counts and user's current reaction
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetCommentLikesQuery } from './get-comment-likes.query';
import { CommentLikeEntity, CommentLikeType } from '../../../infrastructure/persistence/typeorm/comment-like.orm-entity';

export interface CommentLikesResult {
  likesCount: number;
  dislikesCount: number;
  userReaction: 'like' | 'dislike' | null; // Current user's reaction
}

@QueryHandler(GetCommentLikesQuery)
export class GetCommentLikesHandler implements IQueryHandler<GetCommentLikesQuery> {
  constructor(
    @InjectRepository(CommentLikeEntity)
    private readonly commentLikeRepository: Repository<CommentLikeEntity>,
  ) {}

  async execute(query: GetCommentLikesQuery): Promise<CommentLikesResult> {
    const { commentId, userId } = query;

    // Get all likes for this comment
    const allLikes = await this.commentLikeRepository.find({
      where: { commentId },
    });

    // Count likes and dislikes
    const likesCount = allLikes.filter(l => l.type === CommentLikeType.LIKE).length;
    const dislikesCount = allLikes.filter(l => l.type === CommentLikeType.DISLIKE).length;

    // Check user's reaction (if userId provided)
    let userReaction: 'like' | 'dislike' | null = null;
    if (userId) {
      const userLike = allLikes.find(l => l.userId === userId);
      if (userLike) {
        userReaction = userLike.type === CommentLikeType.LIKE ? 'like' : 'dislike';
      }
    }

    return {
      likesCount,
      dislikesCount,
      userReaction,
    };
  }
}
