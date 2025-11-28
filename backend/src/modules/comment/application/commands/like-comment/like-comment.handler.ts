/**
 * Like Comment Handler
 * 
 * Handles liking a comment (creates or updates like)
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Logger, NotFoundException } from '@nestjs/common';
import { LikeCommentCommand } from './like-comment.command';
import { CommentLikeEntity, CommentLikeType } from '../../../infrastructure/persistence/typeorm/comment-like.orm-entity';
import { CommentEntity } from '../../../infrastructure/persistence/typeorm/comment.orm-entity';

@CommandHandler(LikeCommentCommand)
export class LikeCommentHandler implements ICommandHandler<LikeCommentCommand> {
  private readonly logger = new Logger(LikeCommentHandler.name);

  constructor(
    @InjectRepository(CommentLikeEntity)
    private readonly commentLikeRepository: Repository<CommentLikeEntity>,
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
  ) {}

  async execute(command: LikeCommentCommand): Promise<void> {
    const { commentId, userId } = command;

    // Verify comment exists
    const comment = await this.commentRepository.findOne({ where: { id: commentId } });
    if (!comment) {
      throw new NotFoundException(`Comment not found: ${commentId}`);
    }

    // Check if user already has a like/dislike on this comment
    let existingLike = await this.commentLikeRepository.findOne({
      where: { commentId, userId },
    });

    if (existingLike) {
      // If already liked, no change needed
      if (existingLike.type === CommentLikeType.LIKE) {
        this.logger.debug(`User ${userId} already liked comment ${commentId}`);
        return;
      }
      
      // If was disliked, change to like
      existingLike.type = CommentLikeType.LIKE;
      existingLike.createdAt = new Date();
      await this.commentLikeRepository.save(existingLike);
      this.logger.log(`Changed dislike to like for comment ${commentId} by user ${userId}`);
    } else {
      // Create new like
      const newLike = this.commentLikeRepository.create({
        commentId,
        userId,
        type: CommentLikeType.LIKE,
      });
      await this.commentLikeRepository.save(newLike);
      this.logger.log(`Created like for comment ${commentId} by user ${userId}`);
    }
  }
}
