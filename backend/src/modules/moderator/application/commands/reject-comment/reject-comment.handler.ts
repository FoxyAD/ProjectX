/**
 * Reject Comment Handler
 * CQRS Command Handler for rejecting comments
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { RejectCommentCommand } from './reject-comment.command';
import { CommentEntity } from '../../../../comment/infrastructure/persistence/typeorm/comment.orm-entity';

@CommandHandler(RejectCommentCommand)
export class RejectCommentHandler implements ICommandHandler<RejectCommentCommand> {
  private readonly logger = new Logger(RejectCommentHandler.name);

  constructor(
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
  ) {}

  async execute(command: RejectCommentCommand): Promise<void> {
    this.logger.log(`Rejecting comment ${command.commentId} by moderator ${command.moderatorId}`);

    const comment = await this.commentRepository.findOne({
      where: { id: command.commentId },
    });

    if (!comment) {
      throw new HttpException('Comment not found', HttpStatus.NOT_FOUND);
    }

    // Update moderation status
    comment.moderationStatus = 'rejected';
    comment.moderatedBy = command.moderatorId;
    comment.moderatedAt = new Date();
    if (command.reason) {
      comment.moderationReason = command.reason;
    }

    await this.commentRepository.save(comment);

    this.logger.log(`Comment ${command.commentId} rejected successfully`);
  }
}
