/**
 * Delete Comment Handler
 * 
 * Application: CQRS Command Handler for admin comment deletion
 * 
 * Security: ADMIN role required (SECURITY_PLAN.md)
 * Audit: Logs WHO deleted WHAT comment WHEN
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DeleteCommentCommand } from './delete-comment.command';

@CommandHandler(DeleteCommentCommand)
export class DeleteCommentHandler implements ICommandHandler<DeleteCommentCommand> {
  private readonly logger = new Logger(DeleteCommentHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(command: DeleteCommentCommand): Promise<void> {
    const { commentId, adminId } = command;

    try {
      this.logger.log(`Admin ${adminId} deleting comment ${commentId}`);

      // Check if comment exists
      const comment = await this.dataSource.query(
        'SELECT id, content, "userId" FROM comments WHERE id = $1',
        [commentId]
      );

      if (!comment || comment.length === 0) {
        throw new NotFoundException(`Comment with ID ${commentId} not found`);
      }

      // Delete the comment
      await this.dataSource.query(
        'DELETE FROM comments WHERE id = $1',
        [commentId]
      );

      this.logger.log(`Comment ${commentId} deleted successfully by admin ${adminId}`);

      // TODO: Add audit log entry when audit system is implemented
    } catch (error) {
      this.logger.error(`Failed to delete comment ${commentId}`, error);
      throw error;
    }
  }
}
