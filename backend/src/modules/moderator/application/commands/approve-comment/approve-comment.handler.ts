/**
 * Approve Comment Handler
 * CQRS Command Handler for approving comments
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ApproveCommentCommand } from './approve-comment.command';
import { CommentEntity } from '../../../../comment/infrastructure/persistence/typeorm/comment.orm-entity';

@CommandHandler(ApproveCommentCommand)
export class ApproveCommentHandler implements ICommandHandler<ApproveCommentCommand> {
  private readonly logger = new Logger(ApproveCommentHandler.name);

  constructor(
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
  ) {}

  async execute(command: ApproveCommentCommand): Promise<void> {
    this.logger.log(`Approving comment ${command.commentId} by moderator ${command.moderatorId}`);

    const comment = await this.commentRepository.findOne({
      where: { id: command.commentId },
    });

    if (!comment) {
      throw new HttpException('Comment not found', HttpStatus.NOT_FOUND);
    }

    // Update moderation status
    comment.moderationStatus = 'approved';
    comment.moderatedBy = command.moderatorId;
    comment.moderatedAt = new Date();
    if (command.reason) {
      comment.moderationReason = command.reason;
    }

    await this.commentRepository.save(comment);

    this.logger.log(`Comment ${command.commentId} approved successfully`);
  }
}
