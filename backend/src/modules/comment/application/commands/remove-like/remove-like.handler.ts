/**
 * Remove Like Handler
 * 
 * Handles removing a like/dislike from a comment
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Logger } from '@nestjs/common';
import { RemoveLikeCommand } from './remove-like.command';
import { CommentLikeEntity } from '../../../infrastructure/persistence/typeorm/comment-like.orm-entity';

@CommandHandler(RemoveLikeCommand)
export class RemoveLikeHandler implements ICommandHandler<RemoveLikeCommand> {
  private readonly logger = new Logger(RemoveLikeHandler.name);

  constructor(
    @InjectRepository(CommentLikeEntity)
    private readonly commentLikeRepository: Repository<CommentLikeEntity>,
  ) {}

  async execute(command: RemoveLikeCommand): Promise<void> {
    const { commentId, userId } = command;

    const result = await this.commentLikeRepository.delete({
      commentId,
      userId,
    });

    if (result.affected && result.affected > 0) {
      this.logger.log(`Removed like/dislike for comment ${commentId} by user ${userId}`);
    } else {
      this.logger.debug(`No like/dislike found to remove for comment ${commentId} by user ${userId}`);
    }
  }
}
