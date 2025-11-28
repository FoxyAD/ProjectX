/**
 * Dislike Comment Handler
 * 
 * Handles disliking a comment (creates or updates dislike)
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Logger, NotFoundException } from '@nestjs/common';
import { DislikeCommentCommand } from './dislike-comment.command';
import { CommentLikeEntity, CommentLikeType } from '../../../infrastructure/persistence/typeorm/comment-like.orm-entity';
import { CommentEntity } from '../../../infrastructure/persistence/typeorm/comment.orm-entity';

@CommandHandler(DislikeCommentCommand)
export class DislikeCommentHandler implements ICommandHandler<DislikeCommentCommand> {
  private readonly logger = new Logger(DislikeCommentHandler.name);

  constructor(
    @InjectRepository(CommentLikeEntity)
    private readonly commentLikeRepository: Repository<CommentLikeEntity>,
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
  ) {}

  async execute(command: DislikeCommentCommand): Promise<void> {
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
      // If already disliked, no change needed
      if (existingLike.type === CommentLikeType.DISLIKE) {
        this.logger.debug(`User ${userId} already disliked comment ${commentId}`);
        return;
      }
      
      // If was liked, change to dislike
      existingLike.type = CommentLikeType.DISLIKE;
      existingLike.createdAt = new Date();
      await this.commentLikeRepository.save(existingLike);
      this.logger.log(`Changed like to dislike for comment ${commentId} by user ${userId}`);
    } else {
      // Create new dislike
      const newDislike = this.commentLikeRepository.create({
        commentId,
        userId,
        type: CommentLikeType.DISLIKE,
      });
      await this.commentLikeRepository.save(newDislike);
      this.logger.log(`Created dislike for comment ${commentId} by user ${userId}`);
    }
  }
}
