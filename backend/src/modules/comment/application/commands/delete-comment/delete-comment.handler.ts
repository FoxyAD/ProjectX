/**
 * Delete Comment Handler
 * 
 * Business Logic: Delete comment (only own comments)
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DeleteCommentCommand } from './delete-comment.command';
import { CommentEntity } from '../../../infrastructure/persistence/typeorm/comment.orm-entity';

@CommandHandler(DeleteCommentCommand)
export class DeleteCommentHandler implements ICommandHandler<DeleteCommentCommand> {
  private readonly logger = new Logger(DeleteCommentHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(command: DeleteCommentCommand): Promise<void> {
    this.logger.log(`Deleting comment: ${command.commentId}`);

    const comment = await this.dataSource
      .getRepository(CommentEntity)
      .findOne({ where: { id: command.commentId } });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== command.userId) {
      throw new UnauthorizedException('You can only delete your own comments');
    }

    await this.dataSource.getRepository(CommentEntity).delete(command.commentId);

    this.logger.log(`✅ Comment deleted: ${command.commentId}`);
  }
}
